/* =========================================================
   ALBUM TABLIC — GŁÓWNY START APLIKACJI
   Wspólny stan, logowanie i uruchamianie modułów albumu.
   ========================================================= */


/* =========================================================
   SUPABASE — KONFIGURACJA
   ========================================================= */

const SUPABASE_TABLE = "stickers";

// Użytkownik pobierany z aktywnej sesji Supabase Auth.
let albumCurrentUser = null;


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

        // Nawigacja działa niezależnie od połączenia z Supabase.
        if (typeof initializeAlbumNavigation === "function") {
            initializeAlbumNavigation();
        }


        /* =================================================
           WCZYTANIE BAZY SUPABASE
           ================================================= */

        try {

            await loadStickersFromSupabase();
            await loadHistoricalCardCountries();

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

        refreshAlbumView();

        // Uzupełnij kilometry na starych kartach nowych krajów w tle.
        // Album pozostaje dostępny podczas przeliczania.
        void recalculateLegacyRoadDistanceCards();


        // Globalne listy państw są niezależne od europejskiego spisu treści.
        if (typeof initializeGlobalCountryPickers === "function") initializeGlobalCountryPickers();

        // Obsługa formularza jest wydzielona do osobnego modułu.
        initializeAlbumFormController();

        // Dane rozpoznane przez skaner trafiają do formularza, ale użytkownik
        // nadal sprawdza i zatwierdza je przed zapisaniem karty.
        const scanParams = new URLSearchParams(window.location.search);
        const scannedPlate = scanParams.get("scanPlate");
        const scannedCountry = scanParams.get("scanCountry");
        const scannedDepartment = scanParams.get("scanDepartment");
        window.albumScannerPhotoPending = scanParams.get("scanPhoto") === "1";
        try {
            window.albumScannerPhotoPending =
                window.albumScannerPhotoPending ||
                sessionStorage.getItem("albumScannerPhotoPending") === "1";
        } catch (storageError) {}
        if (scannedPlate || scannedCountry) {
            const plateInput = document.getElementById("sticker-plate");
            const countryInput = document.getElementById("sticker-country-search");
            const countrySelect = document.getElementById("sticker-country");
            if (plateInput && scannedPlate) plateInput.value = scannedPlate;
            if (countrySelect && scannedCountry) {
                countrySelect.value = scannedCountry;
                if (countryInput && typeof getGlobalCountryLabel === "function") {
                    countryInput.value = getGlobalCountryLabel(scannedCountry);
                }
                countrySelect.dispatchEvent(new Event("change", { bubbles: true }));
                if (scannedDepartment && scannedCountry === "FR") {
                    if (typeof createFrenchDepartmentSelect === "function") createFrenchDepartmentSelect();
                    const departmentSelect = document.getElementById("french-department");
                    const departmentCode = scannedDepartment.toUpperCase().match(/2A|2B|\d{2,3}/);
                    if (departmentSelect && departmentCode) departmentSelect.value = departmentCode[0];
                }
            }
            const form = document.getElementById("sticker-form");
            if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
            window.history.replaceState({}, "", window.location.pathname);
        }

        // Wyszukiwarka działa wyłącznie na prywatnej kolekcji zalogowanego użytkownika.
        if (typeof initializeAlbumSearch === "function") initializeAlbumSearch();

        /* =================================================
           PIERWSZE RENDEROWANIE
           ================================================= */

        if (typeof createFrenchDepartmentSelect === "function") {
            createFrenchDepartmentSelect();
        }

        refreshAlbumView();

    }
);


/* =========================================================
   AKTUALNY KRAJ
   ========================================================= */



/* =========================================================
   GOTOWE
   ========================================================= */

