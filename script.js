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


        /* =================================================
           ELEMENTY FORMULARZA
           ================================================= */

        const addButton =
            document.getElementById(
                "add-sticker-btn"
            );

        const form =
            document.getElementById(
                "sticker-form"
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

        function updateGuestSourceVisibility() {
            if (giftFromField) {
                giftFromField.hidden =
                    !ownerSelect || ownerSelect.value !== "guest";
            }
        }

        if (ownerSelect) {
            ownerSelect.addEventListener(
                "change",
                updateGuestSourceVisibility
            );
        }

        updateGuestSourceVisibility();


        /* =================================================
           OTWIERANIE FORMULARZA
           ================================================= */

        if (
            addButton &&
            form
        ) {

            addButton.addEventListener(
                "click",
                function () {

                    if (
                        form.hasAttribute(
                            "hidden"
                        )
                    ) {

                        // Każde ręczne otwarcie formularza rozpoczyna tryb
                        // dodawania nowej karty, a nie kontynuuje poprzednią edycję.
                        resetEditMode();
                        if (saveButton) {
                            saveButton.textContent = "DODAJ TABLICĘ";
                        }

                        form.removeAttribute(
                            "hidden"
                        );

                        addButton.textContent =
                            "− ZAMKNIJ";

                        if (typeof createFrenchDepartmentSelect === "function") {
            createFrenchDepartmentSelect();
        }
                        updateGuestSourceVisibility();

                    }

                    else {

                        form.setAttribute(
                            "hidden",
                            ""
                        );

                        addButton.textContent =
                            "+ DODAJ TABLICĘ";

                        resetEditMode();

                    }

                }
            );

        }


        /* =================================================
           ROZPOZNAWANIE TABLICY
           ================================================= */

        if (
            plateInput &&
            countrySelect
        ) {

            plateInput.addEventListener(
                "input",
                function () {

                    const plate =
                        plateInput.value.trim();


                    if (!plate) {
                        return;
                    }


                    const frenchDepartmentSelect =
                        document.getElementById(
                            "french-department"
                        );


                    const frenchDepartment =
                        countrySelect.value === "FR" &&
                        frenchDepartmentSelect
                            ? frenchDepartmentSelect.value
                            : "";


                    findCity(
                        countrySelect.value,
                        plate,
                        frenchDepartment
                    );

                }
            );

        }


        /* =================================================
           ZMIANA KRAJU
           ================================================= */

        if (
            countrySelect &&
            plateInput
        ) {

            countrySelect.addEventListener(
                "change",
                function () {

                    if (typeof createFrenchDepartmentSelect === "function") {
            createFrenchDepartmentSelect();
        }


                    const plate =
                        plateInput.value.trim();


                    if (!plate) {
                        return;
                    }


                    const frenchDepartmentSelect =
                        document.getElementById(
                            "french-department"
                        );


                    const frenchDepartment =
                        countrySelect.value === "FR" &&
                        frenchDepartmentSelect
                            ? frenchDepartmentSelect.value
                            : "";


                    findCity(
                        countrySelect.value,
                        plate,
                        frenchDepartment
                    );

                }
            );

        }


        /* =================================================
           ZAPIS / EDYCJA
           ================================================= */

        if (saveButton) {

            saveButton.addEventListener(
                "click",
                async function () {

                    // Zapamiętaj tryb przed zapisem — przy dodawaniu nowej karty
                    // formularz pozostaje otwarty, a przy edycji zamyka się jak dotychczas.
                    const wasEditing = Boolean(editingStickerId);

                    const country =
                        countrySelect
                            ? countrySelect.value
                            : "";


                    const plate =
                        plateInput
                            ? plateInput.value
                                .trim()
                                .toUpperCase()
                            : "";


                    const location =
                        locationInput
                            ? locationInput.value.trim()
                            : "";

                    const locationCountry =
                        locationCountrySelect
                            ? locationCountrySelect.value
                            : "";


                    const owner =
                        country === "UZ"
                            ? "special"
                            : ownerSelect
                                ? ownerSelect.value
                                : "green";

                    const giftFrom =
                        owner === "guest" && giftFromInput
                            ? giftFromInput.value.trim()
                            : "";


                    /* -------------------------------------
                       FRANCJA
                       ------------------------------------- */

                    const frenchDepartmentSelect =
                        document.getElementById(
                            "french-department"
                        );


                    const frenchDepartment =
                        country === "FR" &&
                        frenchDepartmentSelect
                            ? frenchDepartmentSelect.value
                            : "";


                    /* -------------------------------------
                       WALIDACJA KRAJU
                       ------------------------------------- */

                    if (!country) {

                        alert(
                            "Wybierz kraj."
                        );

                        return;

                    }


                    /* -------------------------------------
                       WALIDACJA TABLICY
                       ------------------------------------- */

                    if (!plate) {

                        alert(
                            "Wpisz numer tablicy."
                        );

                        if (plateInput) {
                            plateInput.focus();
                        }

                        return;

                    }


                    /* -------------------------------------
                       WALIDACJA MIEJSCA
                       ------------------------------------- */

                    if (!location) {

                        alert(
                            "Wpisz miejsce, w którym znalazłeś tablicę."
                        );

                        if (locationInput) {
                            locationInput.focus();
                        }

                        return;

                    }

                    if (!locationCountry) {
                        alert("Wybierz kraj, w którym znalazłeś tablicę.");
                        if (locationCountrySelect) locationCountrySelect.focus();
                        return;
                    }


                    /* -------------------------------------
                       FRANCJA
                       ------------------------------------- */

                    if (
                        country === "FR" &&
                        !frenchDepartment
                    ) {

                        alert(
                            "Wybierz departament dla francuskiej tablicy."
                        );

                        if (
                            frenchDepartmentSelect
                        ) {

                            frenchDepartmentSelect.focus();

                        }

                        return;

                    }


                    /* =================================================
                       DUPLIKAT
                       ================================================= */

                    const duplicate =
                        findDuplicateSticker(
                            country,
                            plate,
                            editingStickerId
                        );


                    if (duplicate) {

                        alert(
                            "Ta tablica jest już w kolekcji!\n\n" +
                            country +
                            " " +
                            plate +
                            "\n\n" +
                            "Nie dodaję duplikatu."
                        );

                        return;

                    }


                    /* =================================================
                       POCHODZENIE
                       ================================================= */

                    const detectedCity =
                        findCity(
                            country,
                            plate,
                            frenchDepartment
                        );


                    /* =================================================
                       STAŁA RZADKOŚĆ
                       ================================================= */

                    const fixedStars =
                        getFixedCountryStars(
                            country
                        );


                    /* =================================================
                       FALLBACK
                       ================================================= */

                    const fallbackStars =
                        getFallbackCountryStars(
                            country
                        );


                    /* =================================================
                       BRAK POCHODZENIA
                       ================================================= */

                    if (
                        !detectedCity &&
                        fixedStars === null &&
                        fallbackStars === null
                    ) {

                        const continueWithoutOrigin =
                            confirm(
                                "Nie udało się rozpoznać miejscowości pochodzenia tablicy.\n\n" +
                                "Tablica zostanie dodana bez automatycznej odległości.\n\n" +
                                "Czy chcesz kontynuować?"
                            );


                        if (
                            !continueWithoutOrigin
                        ) {

                            return;

                        }

                    }


                    /* =================================================
                       BLOKADA PRZYCISKU
                       ================================================= */

                    saveButton.disabled =
                        true;


                    const oldButtonText =
                        saveButton.textContent;


                    saveButton.textContent =
                        "OBLICZANIE ODLEGŁOŚCI...";


                    /* =================================================
                       ODLEGŁOŚĆ
                       ================================================= */

                    let distanceResult =
                        null;


                    /* =================================================
                       KRAJ STAŁY
                       ================================================= */

                    if (
                        !detectedCity &&
                        fixedStars !== null
                    ) {

                        distanceResult = {

                            kilometers:
                                null,

                            distanceText:
                                null,

                            stars:
                                fixedStars,

                            starsText:
                                "★".repeat(
                                    fixedStars
                                )

                        };

                    }


                    /* =================================================
                       FALLBACK
                       ================================================= */

                    else if (
                        !detectedCity &&
                        fallbackStars !== null
                    ) {

                        distanceResult = {

                            kilometers:
                                null,

                            distanceText:
                                null,

                            stars:
                                fallbackStars,

                            starsText:
                                "★".repeat(
                                    fallbackStars
                                )

                        };

                    }


                    /* =================================================
                       NORMALNE LICZENIE
                       ================================================= */

                    else if (
                        detectedCity
                    ) {

                        try {

                            distanceResult =
                                await calculateStickerDistance(
                                    country,
                                    detectedCity,
                                    location,
                                    locationCountry
                                );

                        }

                        catch (error) {

                            console.error(
                                "Błąd obliczania odległości:",
                                error
                            );

                            distanceResult =
                                null;

                        }

                    }


                    /* =================================================
                       AWARYJNE GWIAZDKI, GDY TRASY NIE MA
                       ================================================= */

                    if (
                        detectedCity &&
                        distanceResult &&
                        fixedStars !== null
                    ) {
                        distanceResult.stars = fixedStars;
                        distanceResult.starsText =
                            "★".repeat(fixedStars);
                    }

                    if (
                        !distanceResult &&
                        fixedStars !== null
                    ) {
                        distanceResult = {
                            kilometers: null,
                            distanceText: null,
                            stars: fixedStars,
                            starsText: "★".repeat(fixedStars)
                        };
                    } else if (
                        !distanceResult &&
                        fallbackStars !== null
                    ) {
                        distanceResult = {
                            kilometers: null,
                            distanceText: null,
                            stars: fallbackStars,
                            starsText: "★".repeat(fallbackStars)
                        };
                    }


                    /* =================================================
                       PRZYCISK
                       ================================================= */

                    saveButton.disabled =
                        false;


                    saveButton.textContent =
                        oldButtonText;


                    /* =================================================
                       EDYCJA
                       ================================================= */

                    if (
                        editingStickerId
                    ) {

                        const index =
                            stickersCache.findIndex(
                                function (sticker) {

                                    return (
                                        String(sticker.id) ===
                                        String(editingStickerId)
                                    );

                                }
                            );


                        if (
                            index !== -1
                        ) {

                            const oldSticker =
                                stickersCache[index];


                            const updatedSticker = {

                                ...oldSticker,

                                country:
                                    country,

                                plate:
                                    plate,

                                location:
                                    location,

                                location_country:
                                    locationCountry,

                                origin:
                                    detectedCity ||
                                    "",

                                department:
                                    country === "FR"
                                        ? frenchDepartment
                                        : oldSticker.department || "",

                                owner:
                                    owner,

                                gift_from:
                                    giftFrom || null,

                                kilometers:
                                    distanceResult
                                        ? distanceResult.kilometers
                                        : null,

                                stars:
                                    distanceResult
                                        ? distanceResult.stars
                                        : 0

                            };


                            try {

                                await updateStickerInSupabase(
                                    updatedSticker
                                );

                                stickersCache[index] =
                                    updatedSticker;

                            }

                            catch (error) {

                                console.error(
                                    "Błąd aktualizacji naklejki:",
                                    error
                                );

                                alert(
                                    "Nie udało się zapisać zmian w bazie.\n\n" +
                                    error.message
                                );

                                return;

                            }

                        }


                        editingStickerId =
                            null;


                        /* -----------------------------------------
                           KOMUNIKAT
                           ----------------------------------------- */

                        let message =
                            "Tablica została zaktualizowana!\n\n" +
                            country +
                            " " +
                            plate +
                            "\nZnaleziono: " +
                            location;


                        if (
                            country === "FR" &&
                            frenchDepartment
                        ) {

                            message +=
                                "\nDepartament: " +
                                frenchDepartment;

                        }


                        if (
                            detectedCity
                        ) {

                            message +=
                                "\nPochodzenie: " +
                                detectedCity;

                        }


                        if (
                            fixedStars !== null ||
                            fallbackStars !== null
                        ) {

                            const stars =
                                fixedStars !== null
                                    ? fixedStars
                                    : fallbackStars;


                            message +=
                                "\nRzadkość: " +
                                "★".repeat(
                                    stars
                                );

                        }

                        else if (
                            distanceResult
                        ) {

                            message +=
                                "\nOdległość drogowa: " +
                                distanceResult.distanceText +
                                "\nRzadkość: " +
                                distanceResult.starsText;

                        }


                        alert(
                            message
                        );

                    }


                    /* =================================================
                       NOWA KARTA
                       ================================================= */

                    else {

                        const sticker = {

                            id:
                                generateStickerId(),

                            country:
                                country,

                            plate:
                                plate,

                            location:
                                location,

                            location_country:
                                locationCountry,

                            origin:
                                detectedCity ||
                                "",

                            department:
                                country === "FR"
                                    ? frenchDepartment
                                    : "",

                            owner:
                                owner,

                            gift_from:
                                giftFrom || null,

                            date:
                                new Date()
                                    .toISOString(),

                            kilometers:
                                distanceResult
                                    ? distanceResult.kilometers
                                    : null,

                            stars:
                                distanceResult
                                    ? distanceResult.stars
                                    : 0

                        };


                        try {

                            await saveSticker(
                                sticker
                            );

                        }

                        catch (error) {

                            console.error(
                                "Błąd zapisu naklejki:",
                                error
                            );

                            alert(
                                "Nie udało się zapisać naklejki w bazie.\n\n" +
                                error.message
                            );

                            return;

                        }


                        /* -----------------------------------------
                           KOMUNIKAT
                           ----------------------------------------- */

                        let message =
                            "Tablica została dodana do kolekcji!\n\n" +
                            country +
                            " " +
                            plate +
                            "\nZnaleziono: " +
                            location;


                        if (
                            country === "FR" &&
                            frenchDepartment
                        ) {

                            message +=
                                "\nDepartament: " +
                                frenchDepartment;

                        }


                        if (
                            detectedCity
                        ) {

                            message +=
                                "\nPochodzenie: " +
                                detectedCity;

                        }


                        if (
                            fixedStars !== null ||
                            fallbackStars !== null
                        ) {

                            const stars =
                                fixedStars !== null
                                    ? fixedStars
                                    : fallbackStars;


                            message +=
                                "\nRzadkość: " +
                                "★".repeat(
                                    stars
                                );

                        }

                        else if (
                            distanceResult
                        ) {

                            message +=
                                "\nOdległość drogowa: " +
                                distanceResult.distanceText +
                                "\nRzadkość: " +
                                distanceResult.starsText;

                        }

                        else {

                            message +=
                                "\nOdległość: nie udało się obliczyć.";

                        }


                        alert(
                            message
                        );

                    }


                    /* =================================================
                       CZYSZCZENIE
                       ================================================= */

                    if (plateInput) {

                        plateInput.value =
                            "";

                    }


                    if (locationInput) {

                        locationInput.value =
                            "";

                    }

                    if (locationCountrySelect) {
                        locationCountrySelect.value = "";
                    }

                    if (giftFromInput) {
                        giftFromInput.value = "";
                    }

                    if (ownerSelect) {
                        ownerSelect.value = "green";
                    }

                    updateGuestSourceVisibility();


                    if (form) {

                        if (wasEditing) {
                            form.setAttribute("hidden", "");
                        } else {
                            form.removeAttribute("hidden");
                        }

                    }


                    if (addButton) {

                        addButton.textContent = wasEditing
                            ? "+ DODAJ TABLICĘ"
                            : "− ZAMKNIJ";

                    }


                    const frenchWrapper =
                        document.getElementById(
                            "french-department-wrapper"
                        );


                    if (
                        frenchWrapper
                    ) {

                        frenchWrapper.remove();

                    }


                    editingStickerId =
                        null;


                    updateCountryCounters();

                    updateCountryCardStates();

                    refreshAlbumView();

                    // Po dodaniu nowej karty zawsze wracamy do pierwszej
                    // rozkładówki i jawnie pokazujemy formularz. Nie opieramy
                    // widoczności wyłącznie na stanie przycisku lub poprzedniej edycji.
                    if (!wasEditing) {

                        const frontmatter =
                            document.getElementById("album-frontmatter");

                        const spread =
                            document.getElementById("album-spread");

                        const frontmatterNavigation =
                            document.querySelector(".album-frontmatter-navigation");

                        const pagination =
                            document.getElementById("album-pagination");

                        if (frontmatter) frontmatter.hidden = false;
                        if (frontmatterNavigation) frontmatterNavigation.hidden = false;
                        if (spread) spread.hidden = true;
                        if (pagination) pagination.hidden = true;

                        if (form) {
                            form.removeAttribute("hidden");
                            form.style.removeProperty("display");
                        }

                        if (addButton) {
                            addButton.textContent = "− ZAMKNIJ";
                        }

                        setFrontmatterMobilePage("form");
                    }

                }
            );

        }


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
   ROZPOZNAWANIE POCHODZENIA TABLICY
   ========================================================= */

function findCity(
    country,
    plate,
    frenchDepartment = ""
) {

    if (
        !country ||
        !plate
    ) {

        return null;

    }


    const cleanPlate =
        plate
            .toUpperCase()
            .replace(
                /[\s-]/g,
                ""
            );


    if (!cleanPlate) {
        return null;
    }

    if (country === "UZ") {
        return findUzbekistanCity(cleanPlate);
    }

    // Norweska seria KH pochodzi ze stacji rejestracji w Drammen.
    if (country === "NO" && cleanPlate.startsWith("KH")) {
        return "Drammen";
    }


    const databases = {

        "PL":
            typeof POLSKA_KODY !== "undefined"
                ? POLSKA_KODY
                : null,

        "DE":
            typeof NIEMCY_KODY !== "undefined"
                ? NIEMCY_KODY
                : null,

        "RO":
            typeof RUMUNIA_KODY !== "undefined"
                ? RUMUNIA_KODY
                : null,

        "UA":
            typeof UKRAINA_KODY !== "undefined"
                ? UKRAINA_KODY
                : null,

        "CZ":
            typeof CZECHY_KODY !== "undefined"
                ? CZECHY_KODY
                : null,

        "DK":
            typeof DANIA_KODY !== "undefined"
                ? DANIA_KODY
                : null,

        "SE":
            typeof SZWECJA_KODY !== "undefined"
                ? SZWECJA_KODY
                : null,

        "NL":
            typeof HOLANDIA_KODY !== "undefined"
                ? HOLANDIA_KODY
                : null,

        "FR":
            typeof FRANCJA_KODY !== "undefined"
                ? FRANCJA_KODY
                : null,

        "PT":
            typeof PORTUGALIA_KODY !== "undefined"
                ? PORTUGALIA_KODY
                : null,

        "IT":
            typeof WLOCHY_KODY !== "undefined"
                ? WLOCHY_KODY
                : null,

        "ES":
            typeof HISZPANIA_KODY !== "undefined"
                ? HISZPANIA_KODY
                : null,

        "NO":
            typeof NORWEGIA_KODY !== "undefined"
                ? NORWEGIA_KODY
                : null,

        "FI":
            typeof FINLANDIA_KODY !== "undefined"
                ? FINLANDIA_KODY
                : null,

        "BE":
            typeof BELGIA_KODY !== "undefined"
                ? BELGIA_KODY
                : null,

        "AT":
            typeof AUSTRIA_KODY !== "undefined"
                ? AUSTRIA_KODY
                : null,

        "CH":
            typeof SZWAJCARIA_KODY !== "undefined"
                ? SZWAJCARIA_KODY
                : null,

        "HU":
            typeof WEGRY_KODY !== "undefined"
                ? WEGRY_KODY
                : null,

        "SK":
            typeof SLOWACJA_KODY !== "undefined"
                ? SLOWACJA_KODY
                : null,

        "SI":
            typeof SLOWENIA_KODY !== "undefined"
                ? SLOWENIA_KODY
                : null,

        "HR":
            typeof CHORWACJA_KODY !== "undefined"
                ? CHORWACJA_KODY
                : null,

        "XK":
            typeof KOSOWO_KODY !== "undefined"
                ? KOSOWO_KODY
                : null,

        "BG":
            typeof BULGARIA_KODY !== "undefined"
                ? BULGARIA_KODY
                : null,

        "GR":
            typeof GRECJA_KODY !== "undefined"
                ? GRECJA_KODY
                : null,

        "AL":
            typeof ALBANIA_KODY !== "undefined"
                ? ALBANIA_KODY
                : null,

        "EE":
            typeof ESTONIA_KODY !== "undefined"
                ? ESTONIA_KODY
                : null,

        "LV":
            typeof LOTWA_KODY !== "undefined"
                ? LOTWA_KODY
                : null,

        "LT":
            typeof LITWA_KODY !== "undefined"
                ? LITWA_KODY
                : null,

        "IS":
            typeof ISLANDIA_KODY !== "undefined"
                ? ISLANDIA_KODY
                : null,

        "IE":
            typeof IRLANDIA_KODY !== "undefined"
                ? IRLANDIA_KODY
                : null,

        "GB":
            typeof WIELKA_BRYTANIA_KODY !== "undefined"
                ? WIELKA_BRYTANIA_KODY
                : null,

        "BY":
            typeof BIALORUS_KODY !== "undefined"
                ? BIALORUS_KODY
                : null,

        "TR":
            typeof TURCJA_KODY !== "undefined"
                ? TURCJA_KODY
                : null,

        "BG":
            typeof BULGARIA_KODY !== "undefined"
                ? BULGARIA_KODY
                : null,

        "HR":
            typeof CHORWACJA_KODY !== "undefined"
                ? CHORWACJA_KODY
                : null,

        "RS":
            typeof SERBIA_KODY !== "undefined"
                ? SERBIA_KODY
                : null,

        "SI":
            typeof SLOWENIA_KODY !== "undefined"
                ? SLOWENIA_KODY
                : null,

        "ME":
            typeof CZARNOGORA_KODY !== "undefined"
                ? CZARNOGORA_KODY
                : null,

        "GR":
            typeof GRECJA_KODY !== "undefined"
                ? GRECJA_KODY
                : null,

    };


    const database =
        databases[country];


    if (!database) {
        return null;
    }


       /* =====================================================
       CZECHY — KOD REGIONU
       ===================================================== */

    if (country === "CZ") {

        if (/^\d[A-Z]/.test(cleanPlate)) {

            const regionCode =
                cleanPlate.charAt(1);

            return database[regionCode] || null;

        }

        return null;

    }


    /* =====================================================
       FRANCJA
       ===================================================== */

    if (
        country === "FR"
    ) {

        if (
            frenchDepartment
        ) {

            const departmentCode =
                frenchDepartment
                    .toUpperCase()
                    .replace(
                        /[\s-]/g,
                        ""
                    );


            if (
                database[departmentCode]
            ) {

                return database[
                    departmentCode
                ];

            }

        }


        const frenchCodes =
            Object.keys(database)
                .sort(
                    function (a, b) {

                        return (
                            b.length -
                            a.length
                        );

                    }
                );


        for (
            const code of frenchCodes
        ) {

            const cleanCode =
                code
                    .toUpperCase()
                    .replace(
                        /[\s-]/g,
                        ""
                    );


            if (
                cleanPlate.endsWith(
                    cleanCode
                )
            ) {

                return database[
                    code
                ];

            }

        }


        return null;

    }


    /* =====================================================
       IRLANDIA
       ===================================================== */

    if (
        country === "IE"
    ) {

        return findIrishCounty(
            cleanPlate,
            database
        );

    }


    /* =====================================================
       WIELKA BRYTANIA
       ===================================================== */

    if (
        country === "GB"
    ) {

        const gbCode =
            cleanPlate.substring(
                0,
                2
            );


        if (
            database[gbCode]
        ) {

            return database[
                gbCode
            ];

        }


        return null;

    }


    /* =====================================================
       BIAŁORUŚ
       ===================================================== */

    if (
        country === "BY"
    ) {

        const regionCode =
            cleanPlate.slice(-1);


        if (
            database[regionCode]
        ) {

            return database[
                regionCode
            ];

        }


        return null;

    }


    return findCodeInDatabase(
        cleanPlate,
        database
    );

}


/* =========================================================
   IRLANDIA — SZUKANIE HRABSTWA
   ========================================================= */

function findIrishCounty(
    cleanPlate,
    database
) {

    if (
        !cleanPlate ||
        !database
    ) {

        return null;

    }


    const match =
        cleanPlate.match(
            /^(\d{2,3})([A-Z]{1,2})/
        );


    if (!match) {
        return null;
    }


    const countyCode =
        match[2];


    if (
        database[countyCode]
    ) {

        return database[
            countyCode
        ];

    }


    return null;

}


/* =========================================================
   SZUKANIE KODU NA POCZĄTKU
   ========================================================= */

function findCodeInDatabase(
    cleanPlate,
    database
) {

    if (!database) {
        return null;
    }


    const codes =
        Object.keys(database)
            .sort(
                function (a, b) {

                    return (
                        b.length -
                        a.length
                    );

                }
            );


    for (
        const code of codes
    ) {

        const cleanCode =
            code
                .toUpperCase()
                .replace(
                    /[\s-]/g,
                    ""
                );


        if (
            cleanPlate.startsWith(
                cleanCode
            )
        ) {

            return database[
                code
            ];

        }

    }


    return null;

}


/* =========================================================
   GWIAZDKI Z KM
   ========================================================= */

function calculateStarsFromKilometers(
    kilometers
) {

    let stars =
        1;


    if (
        kilometers >= 500
    ) {

        stars =
            2;

    }


    if (
        kilometers >= 1000
    ) {

        stars =
            3;

    }


    if (
        kilometers >= 1500
    ) {

        stars =
            4;

    }


    if (
        kilometers >= 2000
    ) {

        stars =
            5;

    }


    return stars;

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

