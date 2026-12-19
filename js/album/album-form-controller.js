/* =========================================================
   ALBUM TABLIC — KONTROLER FORMULARZA
   Obsługa dodawania, edycji i zapisu kart.
   Uruchamiany po zalogowaniu i pobraniu kolekcji.
   ========================================================= */

function initializeAlbumFormController() {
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
        const otherPeriodField = document.getElementById("other-period-field");
        const otherPeriodInput = document.getElementById("sticker-historical-period");

        function updateGuestSourceVisibility() {
            if (giftFromField) {
                giftFromField.hidden =
                    !ownerSelect || ownerSelect.value !== "guest";
            }
            if (otherPeriodField) {
                otherPeriodField.hidden = !ownerSelect || ownerSelect.value !== "other";
            }
            if (typeof createFrenchDepartmentSelect === "function") createFrenchDepartmentSelect();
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


                    if (!plate || (ownerSelect && ownerSelect.value === "other")) {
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
                    const existingSticker = wasEditing
                        ? stickersCache.find(item => String(item.id) === String(editingStickerId))
                        : null;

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


                    const selectedOwner = ownerSelect ? ownerSelect.value : "green";
                    const owner = country === "UZ" && selectedOwner !== "other"
                        ? "special"
                        : selectedOwner;

                    const giftFrom =
                        owner === "guest" && giftFromInput
                            ? giftFromInput.value.trim()
                            : "";
                    const historicalPeriod = owner === "other" && otherPeriodInput
                        ? otherPeriodInput.value.trim()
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

                    if (owner === "other" && !historicalPeriod) {
                        alert("Wpisz okres lub datę tablicy, np. 1900–1915.");
                        if (otherPeriodInput) otherPeriodInput.focus();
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
                        owner !== "other" &&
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

                    const detectedCity = owner === "other"
                        ? ""
                        : findCity(country, plate, frenchDepartment);


                    // Zmiana samego zapisu tablicy (np. usunięcie spacji)
                    // nie zmienia trasy. Zachowaj istniejący dystans, jeśli
                    // kraj pochodzenia i miejsce znalezienia pozostały takie same.
                    const sameDistanceInputs = Boolean(
                        existingSticker &&
                        String(existingSticker.country || "").toUpperCase() === country &&
                        String(existingSticker.origin || "").trim().toLocaleLowerCase() ===
                            String(detectedCity || "").trim().toLocaleLowerCase() &&
                        String(existingSticker.location || "").trim().toLocaleLowerCase() ===
                            location.trim().toLocaleLowerCase() &&
                        String(existingSticker.location_country || "").toUpperCase() ===
                            locationCountry.toUpperCase()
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
                        owner !== "other" &&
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

                    // Przy kosmetycznej edycji numeru zachowujemy dokładnie
                    // dotychczasową odległość i gwiazdki, bez ponownego
                    // geokodowania i ryzyka wyzerowania danych przez błąd sieci.
                    if (
                        sameDistanceInputs &&
                        typeof existingSticker.kilometers === "number" &&
                        Number.isFinite(existingSticker.kilometers)
                    ) {
                        distanceResult = {
                            kilometers: existingSticker.kilometers,
                            distanceText: formatDistance(existingSticker.kilometers),
                            stars: existingSticker.stars,
                            starsText: "★".repeat(Number(existingSticker.stars) || 0)
                        };
                    }


                    /* =================================================
                       KRAJ STAŁY
                       ================================================= */

                    if (
                        !distanceResult &&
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
                        !distanceResult &&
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
                        owner !== "other" &&
                        !distanceResult &&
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


                    // Nie zapisuj edycji, jeśli dla zmienionej trasy
                    // nie udało się uzyskać nowej odległości. W ten sposób
                    // chwilowy błąd Nominatim/OSRM nie skasuje poprzednich km.
                    if (
                        owner !== "other" &&
                        detectedCity &&
                        !distanceResult &&
                        fixedStars === null &&
                        fallbackStars === null
                    ) {
                        saveButton.disabled = false;
                        saveButton.textContent = oldButtonText;
                        alert(
                            "Nie udało się obliczyć odległości drogowej.\n\n" +
                            "Zmiany nie zostały zapisane, żeby nie utracić dotychczasowych danych. Spróbuj ponownie za chwilę."
                        );
                        return;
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

                                historical_period:
                                    historicalPeriod || null,

                                kilometers:
                                    distanceResult
                                        ? distanceResult.kilometers
                                        : null,

                                stars:
                                    owner === "other"
                                        ? 0
                                        : distanceResult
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

                            historical_period:
                                historicalPeriod || null,

                            date:
                                new Date()
                                    .toISOString(),

                            kilometers:
                                owner === "other"
                                    ? null
                                    : distanceResult
                                        ? distanceResult.kilometers
                                        : null,

                            stars:
                                owner === "other"
                                    ? 0
                                    : distanceResult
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


                        let scannerPhotoSaved = false;
                        let scannerPhotoError = null;
                        if (window.albumScannerPhotoPending && typeof window.attachPendingScannerPhoto === "function") {
                            try {
                                scannerPhotoSaved = await window.attachPendingScannerPhoto(sticker);
                            } catch (photoError) {
                                scannerPhotoError = photoError;
                                console.error("Karta została zapisana, ale zdjęcie ze skanera nie:", photoError);
                            }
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


                        if (window.albumScannerPhotoPending) {
                            window.albumScannerPhotoPending = false;
                            try { sessionStorage.removeItem("albumScannerPhotoPending"); } catch (storageError) {}
                        }
                        if (scannerPhotoSaved) {
                            message += "\nZdjęcie z aparatu zapisano przy karcie.";
                        } else if (scannerPhotoError) {
                            message += "\nKarta została dodana, ale zdjęcie nie zostało zapisane: " +
                                (scannerPhotoError.message || "spróbuj ponownie.");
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


}
