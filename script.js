/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   script.js
   WERSJA 8.0 — SUPABASE

   - SUPABASE JAKO GŁÓWNA BAZA DANYCH
   - KOMPUTER + TELEFON = TA SAMA KOLEKCJA
   - KOLEKCJE ODDZIELONE DLA ZALOGOWANYCH UŻYTKOWNIKÓW
   - ODLEGŁOŚĆ DROGOWA OSRM
   - STAŁA RZADKOŚĆ DLA KRAJÓW
   - FRANCJA — WYBÓR DEPARTAMENTU
   - FRANCJA — PREFEKTURA JAKO PUNKT POCHODZENIA
   - FRANCJA — KOD DEPARTAMENTU Z PRAWEJ STRONY TABLICY
   - SŁOWACJA — FALLBACK ★★
   - IRLANDIA — ROZPOZNAWANIE KODU HRABSTWA
   - AUTOMATYCZNA AKTUALIZACJA STARYCH KART
   - KOLOR KARTY WYNIKA Z GWIAZDEK
   - SPECIAL = ZŁOTA KARTA
   - EDYCJA KART
   - DUPLIKATY NIE SĄ DODAWANE
   ========================================================= */


/* =========================================================
   SUPABASE — KONFIGURACJA
   ========================================================= */

const SUPABASE_TABLE = "stickers";

// Użytkownik pobierany z aktywnej sesji Supabase Auth.
let albumCurrentUser = null;


/* =========================================================
   LOKALNA WERSJA APLIKACJI
   ========================================================= */

const STORAGE_VERSION_KEY =
    "albumStorageVersion";

const STORAGE_VERSION =
    "8";


/* =========================================================
   CACHE NAKLEJEK
   ========================================================= */

let stickersCache = [];

let stickersLoaded = false;

let currentCountryPage = 1;

// Mobilna pozycja na pierwszej rozkładówce.
let currentFrontmatterPage = "form";

// Wspólne rozpoznawanie telefonu także po obróceniu poziomo.
function isMobileAlbumLayout() {
    return window.matchMedia(
        "(max-width: 750px), (pointer: coarse) and (max-height: 750px)"
    ).matches;
}

function setFrontmatterMobilePage(pageName) {

    const frontmatter =
        document.getElementById("album-frontmatter");

    if (!frontmatter) return;

    const isMobile =
        isMobileAlbumLayout();

    const leftPage =
        frontmatter.querySelector('[data-page-side="left"]');

    const rightPage =
        frontmatter.querySelector('[data-page-side="right"]');

    const previousButton =
        document.querySelector(
            ".album-frontmatter-navigation .album-page-nav:first-child"
        );

    const nextButton =
        document.getElementById("album-frontmatter-next");

    currentFrontmatterPage = pageName;

    // Komputer: nadal dwie strony obok siebie.
    if (!isMobile) {

        if (leftPage) leftPage.hidden = false;
        if (rightPage) rightPage.hidden = false;

        if (previousButton) previousButton.disabled = true;

        if (nextButton) {
            nextButton.textContent = "NASTĘPNA →";
        }

        return;
    }

    // Telefon: tylko jedna strona.
    if (leftPage) {
        leftPage.hidden = pageName !== "form";
    }

    if (rightPage) {
        rightPage.hidden = pageName !== "toc";
    }

    if (previousButton) {
        previousButton.disabled = pageName === "form";
    }

    if (nextButton) {
        nextButton.textContent =
            pageName === "form"
                ? "NASTĘPNA →"
                : "OTWÓRZ ALBUM →";
    }
}

/* =========================================================
   AKTUALNIE EDYTOWANA KARTA
   ========================================================= */

let editingStickerId =
    null;


/* =========================================================
   STAŁA RZADKOŚĆ KRAJÓW
   ========================================================= */

const FIXED_COUNTRY_STARS = {

    // 1 GWIAZDKA
    "SE": 1,
    "DK": 1,

    // 2 GWIAZDKI
    "BE": 2,
    "NL": 2,
    "LV": 2,
    "LT": 2,

    // 3 GWIAZDKI
    "FI": 3,
    "ES": 3,
    "EE": 3,
    "LU": 3,
    "HU": 3,
    "IT": 3,

    // 4 GWIAZDKI
    "PT": 4,
    "BA": 4,
    "MT": 4,

    // 5 GWIAZDEK
    "AL": 5,
    "MD": 5,
    "IS": 5,
    "AD": 5,
    "AM": 5,
    "CY": 5,
    "GE": 5,
    "LI": 5,
    "MC": 5,
    "SM": 5

};

/* =========================================================
   FALLBACK RZADKOŚCI
   ========================================================= */

const FALLBACK_COUNTRY_STARS = {

    "SK": 2

};


/* =========================================================
   ODŚWIEŻANIE AKTUALNEGO WIDOKU
   ========================================================= */

function refreshAlbumView() {
    if (typeof renderCurrentCountry === "function") {
        renderCurrentCountry();
        return;
    }

    if (typeof renderSpecialCollectionView === "function") {
        renderSpecialCollectionView();
    }
}

/* =========================================================
   START
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        // Album jest dostępny wyłącznie po zalogowaniu.
        if (!window.albumAuth) {
            alert("Nie udało się uruchomić modułu logowania. Odśwież stronę.");
            return;
        }

        albumCurrentUser = await window.albumAuth.requireSession();
        if (!albumCurrentUser) return;

        initializeAlbum();

        // Nawigacja działa niezależnie od połączenia z Supabase.
        if (typeof initializeAlbumNavigation === "function") {
            initializeAlbumNavigation();
        }


        /* =================================================
           WCZYTANIE BAZY SUPABASE
           ================================================= */

        try {

            await loadStickersFromSupabase();

        }

        catch (error) {

            console.error(
                "Błąd połączenia z Supabase:",
                error
            );

            alert(
                "Nie udało się połączyć z bazą albumu.\n\n" +
                "Sprawdź połączenie z internetem."
            );

            return;

        }


        // Kolekcje są pobierane wyłącznie z konta aktualnie zalogowanego użytkownika.
        // Nie importujemy globalnego localStorage pomiędzy kontami.


        /* =================================================
           ODŚWIEŻENIE ALBUMU PO WCZYTANIU BAZY
           ================================================= */

        updateCountryCounters();

        updateCountryCardStates();

        refreshAlbumView();

        // Uzupełnij kilometry na starych kartach nowych krajów w tle.
        // Album pozostaje dostępny podczas przeliczania.
        void recalculateLegacyRoadDistanceCards();


        // Obsługa formularza jest wydzielona do osobnego modułu.
        initializeAlbumFormController();

        /* =================================================
           PIERWSZE RENDEROWANIE
           ================================================= */

        if (typeof createFrenchDepartmentSelect === "function") {
            createFrenchDepartmentSelect();
        }

        updateCountryCounters();

        updateCountryCardStates();

        refreshAlbumView();

    }
);


/* =========================================================
   SUPABASE — NAGŁÓWKI
   ========================================================= */

/* =========================================================
   SUPABASE — POBIERANIE NAKLEJEK ZALOGOWANEGO UŻYTKOWNIKA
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
        updateCountryCounters();
        updateCountryCardStates();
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

function initializeAlbum() {

    const currentVersion =
        localStorage.getItem(
            STORAGE_VERSION_KEY
        );


    if (
        currentVersion !==
        STORAGE_VERSION
    ) {

        localStorage.setItem(
            STORAGE_VERSION_KEY,
            STORAGE_VERSION
        );

    }

}


/* =========================================================
   STAŁA RZADKOŚĆ KRAJU
   ========================================================= */

function getFixedCountryStars(
    country
) {

    if (
        Object.prototype.hasOwnProperty.call(
            FIXED_COUNTRY_STARS,
            country
        )
    ) {

        return FIXED_COUNTRY_STARS[
            country
        ];

    }


    return null;

}


/* =========================================================
   FALLBACK RZADKOŚCI
   ========================================================= */

function getFallbackCountryStars(
    country
) {

    if (
        Object.prototype.hasOwnProperty.call(
            FALLBACK_COUNTRY_STARS,
            country
        )
    ) {

        return FALLBACK_COUNTRY_STARS[
            country
        ];

    }


    return null;

}


/* =========================================================
   EDYCJA KARTY
   ========================================================= */

function editSticker(
    sticker
) {

    editingStickerId =
        sticker.id;


    const form =
        document.getElementById(
            "sticker-form"
        );


    const addButton =
        document.getElementById(
            "add-sticker-btn"
        );


    const saveButton =
        document.getElementById(
            "save-sticker-btn"
        );


    const countrySelect =
        document.getElementById(
            "sticker-country"
        );


    const plateInput =
        document.getElementById(
            "sticker-plate"
        );


    const locationInput =
        document.getElementById(
            "sticker-location"
        );

    const locationCountrySelect =
        document.getElementById(
            "sticker-location-country"
        );


    const ownerSelect =
        document.getElementById(
            "sticker-owner"
        );

    const giftFromField =
        document.getElementById("guest-source-field");

    const giftFromInput =
        document.getElementById("sticker-gift-from");


    if (countrySelect) {

        countrySelect.value =
            sticker.country;

    }


    if (typeof createFrenchDepartmentSelect === "function") {
            createFrenchDepartmentSelect();
        }


    const frenchDepartmentSelect =
        document.getElementById(
            "french-department"
        );


    if (
        frenchDepartmentSelect &&
        sticker.country === "FR"
    ) {

        frenchDepartmentSelect.value =
            sticker.department ||
            "";

    }


    if (plateInput) {

        plateInput.value =
            sticker.plate;

    }


    if (locationInput) {

        locationInput.value =
            sticker.location;

    }

    if (locationCountrySelect) {
        locationCountrySelect.value =
            sticker.location_country || "";
    }


    if (ownerSelect) {

        ownerSelect.value =
            sticker.owner;

    }

    if (giftFromInput) {
        giftFromInput.value = sticker.gift_from || "";
    }

    if (giftFromField) {
        giftFromField.hidden = sticker.owner !== "guest";
    }


    // Formularz edycji znajduje się na pierwszej rozkładówce.
    // Najpierw pokaż ją ponownie, bo podczas przeglądania krajów
    // cały frontmatter jest ukryty.
    const frontmatter =
        document.getElementById("album-frontmatter");

    const spread =
        document.getElementById("album-spread");

    const pagination =
        document.getElementById("album-pagination");

    const frontmatterNavigation =
        document.querySelector(".album-frontmatter-navigation");

    if (frontmatter) {
        frontmatter.hidden = false;
    }

    if (frontmatterNavigation) {
        frontmatterNavigation.hidden = false;
    }

    if (spread) {
        spread.hidden = true;
    }

    if (pagination) {
        pagination.hidden = true;
    }

    // Na telefonie pokaż lewą stronę z formularzem,
    // a na komputerze pozostaw obie strony rozkładówki.
    setFrontmatterMobilePage("form");

    if (form) {
        form.removeAttribute("hidden");
    }


    if (addButton) {

        addButton.textContent =
            "− ZAMKNIJ";

    }


    if (saveButton) {

        saveButton.textContent =
            "ZAPISZ ZMIANY";

    }


    if (form) {
        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    if (plateInput) {
        window.setTimeout(function () {
            plateInput.focus({ preventScroll: true });
        }, 250);
    }

}


/* =========================================================
   ANULOWANIE TRYBU EDYCJI
   ========================================================= */

function resetEditMode() {

    editingStickerId =
        null;


    const saveButton =
        document.getElementById(
            "save-sticker-btn"
        );


    if (saveButton) {

        saveButton.textContent =
            "DODAJ TABLICĘ";

    }

    const giftFromInput =
        document.getElementById("sticker-gift-from");

    const giftFromField =
        document.getElementById("guest-source-field");

    if (giftFromInput) giftFromInput.value = "";
    if (giftFromField) giftFromField.hidden = true;

}


/* =========================================================
   LEGACY LOCALSTORAGE MIGRATION DISABLED
   Dane kolekcji są już przypisane do kont użytkowników w Supabase.
   Nie kopiujemy globalnego localStorage pomiędzy kontami.
   ========================================================= */

/* =========================================================
   AKTUALNY KRAJ
   ========================================================= */

function getCurrentCountry() {

    const file =
        window.location.pathname
            .split("/")
            .pop()
            .toLowerCase();

    const countries = {
        "ad.html": "AD",
        "al.html": "AL",
        "am.html": "AM",
        "at.html": "AT",
        "az.html": "AZ",
        "ba.html": "BA",
        "be.html": "BE",
        "bg.html": "BG",
        "by.html": "BY",
        "ch.html": "CH",
        "cy.html": "CY",
        "cz.html": "CZ",
        "de.html": "DE",
        "dk.html": "DK",
        "ee.html": "EE",
        "es.html": "ES",
        "fi.html": "FI",
        "fr.html": "FR",
        "gb.html": "GB",
        "ge.html": "GE",
        "gr.html": "GR",
        "hr.html": "HR",
        "hu.html": "HU",
        "ie.html": "IE",
        "is.html": "IS",
        "it.html": "IT",
        "kz.html": "KZ",
        "li.html": "LI",
        "lt.html": "LT",
        "lu.html": "LU",
        "lv.html": "LV",
        "mc.html": "MC",
        "md.html": "MD",
        "me.html": "ME",
        "mk.html": "MK",
        "mt.html": "MT",
        "nl.html": "NL",
        "no.html": "NO",
        "pl.html": "PL",
        "pt.html": "PT",
        "ro.html": "RO",
        "rs.html": "RS",
        "ru.html": "RU",
        "se.html": "SE",
        "si.html": "SI",
        "sk.html": "SK",
        "sm.html": "SM",
        "tr.html": "TR",
        "ua.html": "UA",
        "va.html": "VA",
        "xk.html": "XK"
    };

    return countries[file] || null;

}


/* =========================================================
   LICZNIKI PAŃSTW
   ========================================================= */

function updateCountryCounters() {

    const stickers = getStickers();

    const countryCards =
        document.querySelectorAll(".country-card");

    countryCards.forEach(function (card) {

        const href = card.getAttribute("href");

        if (!href) {
            return;
        }

        const match = href.match(
            /countries\/([a-z]{2})\.html/i
        );

        if (!match) {
            return;
        }

        const country = match[1].toUpperCase();

        const count = stickers.filter(function (sticker) {
            return sticker.country === country;
        }).length;

        const countElement =
            card.querySelector(".country-card-count");

        if (!countElement) {
            return;
        }

        if (count === 1) {
            countElement.textContent = "1 naklejka";
        } else {
            countElement.textContent = count + " naklejek";
        }

    });

}


/* =========================================================
   KOLOR KART PAŃSTW
   ========================================================= */

function updateCountryCardStates() {

    const stickers = getStickers();

    const countryCards =
        document.querySelectorAll(".country-card");

    countryCards.forEach(function (card) {

        const href = card.getAttribute("href");

        if (!href) {
            return;
        }

        const match = href.match(
            /countries\/([a-z]{2})\.html/i
        );

        if (!match) {
            return;
        }

        const country = match[1].toUpperCase();

        const count = stickers.filter(function (sticker) {
            return sticker.country === country;
        }).length;

        card.classList.remove(
            "country-empty",
            "country-active"
        );

        if (count === 0) {
            card.classList.add("country-empty");
        } else {
            card.classList.add("country-active");
        }

    });

}


/* =========================================================
   DUPLIKAT
   ========================================================= */

function findDuplicateSticker(country, plate, ignoreId) {

    const stickers = getStickers();

    const cleanPlate = plate
        .toUpperCase()
        .replace(/[\s-]/g, "");

    return stickers.find(function (sticker) {

        if (
            ignoreId &&
            String(sticker.id) === String(ignoreId)
        ) {
            return false;
        }

        if (sticker.country !== country) {
            return false;
        }

        const existingPlate = String(
            sticker.plate || ""
        )
            .toUpperCase()
            .replace(/[\s-]/g, "");

        return existingPlate === cleanPlate;

    }) || null;

}


/* =========================================================
   POBIERANIE NAKLEJEK
   ========================================================= */

function getStickers() {

    return stickersCache;

}


/* =========================================================
   USUWANIE NAKLEJKI
   ========================================================= */

async function deleteSticker(stickerToDelete) {

    await deleteStickerFromSupabase(stickerToDelete);

    stickersCache = stickersCache.filter(function (sticker) {

        return (
            String(sticker.id) !==
            String(stickerToDelete.id)
        );

    });

}


/* =========================================================
   GENEROWANIE ID
   ========================================================= */

function generateStickerId() {

    return (
        Date.now().toString(36) +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 10)
    );

}


/* =========================================================
   GOTOWE
   ========================================================= */

