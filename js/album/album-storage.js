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
   AUTOMATYCZNE UZGADNIANIE GWIAZDEK I UZUPEŁNIANIE DYSTANSÓW
   ========================================================= */

async function recalculateLegacyRoadDistanceCards() {

    if (!albumCurrentUser || !Array.isArray(stickersCache)) {
        return;
    }

    // Nowa wersja działa raz na konto i obejmuje wszystkie zwykłe karty.
    // Karty GUEST i VIP zachowują własny system serduszek/gwiazdek.
    const migrationVersion = "v5.2-star-threshold-reconciliation-1";
    const migrationKey =
        "album-road-distance:" +
        albumCurrentUser.id +
        ":" +
        migrationVersion;

    if (localStorage.getItem(migrationKey) === "done") {
        return;
    }

    let updated = 0;
    let distanceUpdated = 0;
    let failed = 0;
    let withoutRouteData = 0;
    let checked = 0;

    for (const sticker of stickersCache) {

        if (
            sticker.owner === "guest" ||
            sticker.owner === "special" ||
            sticker.owner === "other" ||
            sticker.owner === "historic"
        ) {
            continue;
        }

        checked++;

        const country = String(sticker.country || "").toUpperCase();
        const fixedStars = getFixedCountryStars(country);
        const fallbackStars = getFallbackCountryStars(country);

        const hasKilometers =
            sticker.kilometers !== null &&
            sticker.kilometers !== undefined &&
            String(sticker.kilometers).trim() !== "" &&
            Number.isFinite(Number(sticker.kilometers));

        const missingDistance = !hasKilometers;
        let nextSticker = { ...sticker };
        let changed = false;

        // Najpierw ustalamy gwiazdki według aktualnych, centralnych reguł.
        let expectedStars = null;

        if (fixedStars !== null) {
            expectedStars = fixedStars;
        } else if (fallbackStars !== null) {
            expectedStars = fallbackStars;
        } else if (hasKilometers) {
            expectedStars = getDistanceStars(Number(sticker.kilometers));
        }

        // Brak dystansu nie blokuje poprawienia gwiazdek krajów stałych.
        if (
            expectedStars !== null &&
            Number(sticker.stars) !== expectedStars
        ) {
            nextSticker.stars = expectedStars;
            changed = true;
        }

        // Dystans uzupełniamy wyłącznie wtedy, gdy mamy jawny kraj znalezienia,
        // miejscowość znalezienia i wiarygodne pochodzenie tablicy.
        if (
            missingDistance &&
            sticker.location &&
            sticker.location_country
        ) {
            const origin =
                findCity(
                    country,
                    sticker.plate,
                    sticker.department || ""
                ) ||
                sticker.origin ||
                "";

            if (!origin) {
                withoutRouteData++;
            } else {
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
                    } else {
                        nextSticker.origin = origin;
                        nextSticker.kilometers = result.kilometers;

                        // Kraje stałe/fallback zachowują swoje reguły;
                        // pozostałe dostają gwiazdki z nowego progu dystansu.
                        const routeStars =
                            fixedStars !== null
                                ? fixedStars
                                : fallbackStars !== null
                                    ? fallbackStars
                                    : getDistanceStars(result.kilometers);

                        if (Number(nextSticker.stars) !== routeStars) {
                            nextSticker.stars = routeStars;
                        }

                        changed = true;
                        distanceUpdated++;
                    }
                } catch (error) {
                    failed++;
                    console.warn(
                        "Nie udało się uzupełnić dystansu:",
                        country,
                        sticker.plate,
                        error
                    );
                }
            }
        } else if (missingDistance) {
            withoutRouteData++;
        }

        if (changed) {
            try {
                await updateStickerInSupabase(nextSticker);
                Object.assign(sticker, nextSticker);
                updated++;
            } catch (error) {
                failed++;
                console.warn(
                    "Nie udało się uzgodnić karty:",
                    country,
                    sticker.plate,
                    error
                );
            }
        }
    }

    // Braki danych adresowych nie blokują migracji. Błędy sieci/zapisu
    // pozostawiają ją do ponowienia przy kolejnym uruchomieniu albumu.
    if (failed === 0) {
        localStorage.setItem(migrationKey, "done");
    }

    if (updated > 0) {
        refreshAlbumView();
    }

    console.log(
        "Uzgadnianie gwiazdek i dystansów zakończone:",
        { updated, distanceUpdated, failed, withoutRouteData, checked }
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
            historical_period: sticker.historical_period || null,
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
