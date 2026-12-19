/* =========================================================
   ALBUM TABLIC — EDYCJA KART
   Wypełnianie formularza i resetowanie trybu edycji.
   ========================================================= */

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
        if (typeof setGlobalCountryPickerValue === "function") {
            setGlobalCountryPickerValue("sticker-country", sticker.country);
        } else {
            countrySelect.value = sticker.country;
        }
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
        if (typeof setGlobalCountryPickerValue === "function") {
            setGlobalCountryPickerValue("sticker-location-country", sticker.location_country || "");
        } else {
            locationCountrySelect.value = sticker.location_country || "";
        }
    }


    if (ownerSelect) {

        ownerSelect.value =
            sticker.owner;
        ownerSelect.dispatchEvent(new Event("change"));

    }

    if (giftFromInput) {
        giftFromInput.value = sticker.gift_from || "";
    }

    if (giftFromField) {
        giftFromField.hidden = sticker.owner !== "guest";
    }
    if (sticker.owner === "historic") {
        if (!setHistoricalPeriodFromString(sticker.historical_period)) {
            setHistoricalPeriodDefaults(sticker.country, true);
        }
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

    const historicalStart = document.getElementById("sticker-historical-start");
    const historicalEnd = document.getElementById("sticker-historical-end");
    if (historicalStart) historicalStart.value = "";
    if (historicalEnd) historicalEnd.value = "";
    if (typeof updateHistoricalFieldsVisibility === "function") updateHistoricalFieldsVisibility();

}


/* =========================================================
   LEGACY LOCALSTORAGE MIGRATION DISABLED
   Dane kolekcji są już przypisane do kont użytkowników w Supabase.
   Nie kopiujemy globalnego localStorage pomiędzy kontami.
   ========================================================= */
