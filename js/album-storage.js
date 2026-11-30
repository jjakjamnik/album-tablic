/* =========================================================
   ALBUM TABLIC — WARSTWA DANYCH
   Odczyt i zapis kolekcji użytkownika w Supabase.
   ========================================================= */

async function loadStickersFromSupabase() {
    if (!albumCurrentUser) throw new Error("Brak zalogowanego użytkownika.");

    const { data, error } = await window.albumAuth.client
        .from(SUPABASE_TABLE)
        .select("*")
        .eq("user_id", albumCurrentUser.id);

    if (error) throw new Error("Nie udało się pobrać kolekcji: " + error.message);
    if (!Array.isArray(data)) throw new Error("Supabase zwrócił nieprawidłowe dane.");

    stickersCache = data;
    stickersLoaded = true;
    console.log("Supabase: wczytano", stickersCache.length, "naklejek użytkownika.");
}

/* =========================================================
   AUTOMATYCZNE UZUPEŁNIANIE ODLEGŁOŚCI NA STARYCH KARTACH
   ========================================================= */

async function recalculateLegacyRoadDistanceCards() {

    if (!albumCurrentUser || !Array.isArray(stickersCache)) {
        return;
    }

    // Jednorazowe, krajowo świadome przeliczenie starszych kart:
    // wszystkie znaleziska poza Polską oraz karty bez dystansu.
    const migrationVersion = "v5.0-found-country-backfill-1";
    const migrationKey =
        "album-road-distance:" +
        albumCurrentUser.id +
        ":" +
        migrationVersion;

    if (localStorage.getItem(migrationKey) === "done") {
        return;
    }

    const candidates = stickersCache.filter(sticker => {
        const country = String(sticker.country || "").toUpperCase();
        const hasFoundCountry = Boolean(sticker.location_country);
        const missingDistance =
            sticker.kilometers === null ||
            sticker.kilometers === undefined ||
            !Number.isFinite(Number(sticker.kilometers));

        const hasVariableRarity =
            getFixedCountryStars(country) === null &&
            getFallbackCountryStars(country) === null;

        return hasFoundCountry &&
            hasVariableRarity &&
            (sticker.location_country !== "PL" || missingDistance);
    });

    let updated = 0;
    let failed = 0;
    let unrecognized = 0;

    for (const sticker of candidates) {

        const country = String(sticker.country || "").toUpperCase();
        const origin =
            findCity(
                country,
                sticker.plate,
                sticker.department || ""
            ) ||
            sticker.origin ||
            "";

        if (!origin) {
            unrecognized++;
            continue;
        }

        try {

            const result = await calculateStickerDistance(
                country,
                origin,
                sticker.location,
                sticker.location_country
            );

            if (
                !result ||
                typeof result.kilometers !== "number" ||
                !Number.isFinite(result.kilometers)
            ) {
                failed++;
                continue;
            }

            const updatedSticker = {
                ...sticker,
                origin,
                kilometers: result.kilometers,
                stars: result.stars
            };

            await updateStickerInSupabase(updatedSticker);
            Object.assign(sticker, updatedSticker);
            updated++;

        } catch (error) {

            failed++;

            console.warn(
                "Nie udało się przeliczyć starszej karty:",
                country,
                sticker.plate,
                error
            );

        }
    }

    // Błędy sieciowe zostawiają migrację do ponowienia przy kolejnej sesji.
    if (failed === 0) {
        localStorage.setItem(migrationKey, "done");
    }

    if (updated > 0) {

        refreshAlbumView();
    }

    console.log(
        "Krajowo świadoma aktualizacja odległości:",
        { updated, failed, unrecognized, checked: candidates.length }
    );
}


/* =========================================================
   SUPABASE — DODAWANIE
   ========================================================= */

async function saveSticker(sticker) {
    if (!albumCurrentUser) throw new Error("Brak zalogowanego użytkownika.");

    const { data, error } = await window.albumAuth.client
        .from(SUPABASE_TABLE)
        .insert({ ...sticker, user_id: albumCurrentUser.id })
        .select("*")
        .single();

    if (error) throw new Error("Nie udało się zapisać tablicy: " + error.message);
    stickersCache.push(data);
    window.albumAuth.client.functions.invoke("send-push", {
        body: { action: "notify", eventType: "new_sticker" }
    }).then(function (result) {
        if (result.error || (result.data && result.data.error)) {
            console.warn("Powiadomienie o nowej tablicy nie zostało wysłane:", result.error || result.data.error);
        }
    }).catch(function (error) {
        console.warn("Powiadomienie o nowej tablicy niedostępne:", error);
    });
    console.log("Supabase: dodano", data.country, data.plate);
}

/* =========================================================
   SUPABASE — EDYCJA
   ========================================================= */

async function updateStickerInSupabase(sticker) {
    if (!albumCurrentUser) throw new Error("Brak zalogowanego użytkownika.");

    const { data, error } = await window.albumAuth.client
        .from(SUPABASE_TABLE)
        .update({
            country: sticker.country,
            plate: sticker.plate,
            location: sticker.location,
            location_country: sticker.location_country || null,
            origin: sticker.origin,
            department: sticker.department,
            owner: sticker.owner,
            gift_from: sticker.gift_from || null,
            date: sticker.date,
            kilometers: sticker.kilometers,
            stars: sticker.stars
        })
        .eq("id", sticker.id)
        .eq("user_id", albumCurrentUser.id)
        .select("*")
        .maybeSingle();

    if (error) throw new Error("Nie udało się zaktualizować tablicy: " + error.message);
    if (!data) throw new Error("Nie znaleziono tej tablicy w Twojej kolekcji.");

    const index = stickersCache.findIndex(item => item.id === sticker.id);
    if (index >= 0) stickersCache[index] = data;
    console.log("Supabase: zaktualizowano", data.country, data.plate);
}

/* =========================================================
   SUPABASE — USUWANIE
   ========================================================= */

async function deleteStickerFromSupabase(sticker) {
    if (!albumCurrentUser) throw new Error("Brak zalogowanego użytkownika.");

    const { data, error } = await window.albumAuth.client
        .from(SUPABASE_TABLE)
        .delete()
        .eq("id", sticker.id)
        .eq("user_id", albumCurrentUser.id)
        .select("id")
        .maybeSingle();

    if (error) throw new Error("Nie udało się usunąć tablicy: " + error.message);
    if (!data) throw new Error("Nie znaleziono tej tablicy w Twojej kolekcji.");
    console.log("Supabase: usunięto", sticker.country, sticker.plate);
}

/* =========================================================
   INICJALIZACJA
   ========================================================= */
