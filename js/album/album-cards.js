/* =========================================================
   ALBUM TABLIC — RENDEROWANIE KART
   album-cards.js

   Renderer kart głównego albumu i kolekcji specjalnych.
   Korzysta z funkcji danych/edycji z script.js:
   - findCity()
   - editSticker()
   - deleteSticker()
   - refreshAlbumView()
   ========================================================= */

/* =========================================================
   OZNACZENIA PASÓW TABLIC
   ========================================================= */

/* =========================================================
   TWORZENIE KARTY
   ========================================================= */

function createStickerCard(sticker, cardNumber) {

    const article = document.createElement("article");

    let stickerClass = getStickerColorClass(sticker);

    if (sticker.owner === "special") {
        stickerClass = "sticker-gold";
    } else if (sticker.owner === "guest") {
        stickerClass = "sticker-purple";
    } else if (sticker.owner === "other") {
        stickerClass = "sticker-other";
    }

    article.className = "sticker " + stickerClass;

    /* GÓRNY NAGŁÓWEK */

    const header = document.createElement("div");
    header.className = "sticker-header";

    const collectionName = document.createElement("div");
    collectionName.className = "sticker-collection-name";
    collectionName.textContent = String(cardNumber).padStart(3, "0");

    const countryCode = document.createElement("div");
    countryCode.className = "sticker-country-code";
    countryCode.textContent = sticker.country;

    // Każda karta może mieć własne, prywatne zdjęcie.
    const photoIndicator = document.createElement("button");
    photoIndicator.type = "button";
    photoIndicator.className = "sticker-photo-indicator is-empty";
    photoIndicator.textContent = "📷";
    photoIndicator.title = "Prywatne zdjęcie tej karty";
    photoIndicator.setAttribute("aria-label", "Prywatne zdjęcie tablicy");
    if (typeof window.initializePrivateStickerPhoto === "function") {
        window.initializePrivateStickerPhoto(sticker, photoIndicator);
    } else {
        photoIndicator.disabled = true;
    }

    header.appendChild(collectionName);
    header.appendChild(photoIndicator);
    header.appendChild(countryCode);

    /* OZNACZENIE EDYCJI */

    const edition = document.createElement("div");
    edition.className = "sticker-edition";

    if (sticker.owner === "special") {
        edition.textContent = "VIP EDITION";
    } else if (sticker.owner === "guest") {
        edition.textContent = sticker.gift_from
            ? "PREZENT OD: " + sticker.gift_from
            : "KARTA GOŚCINNA";
        edition.style.fontSize = "8px";
        edition.style.letterSpacing = "0.35px";
        edition.style.lineHeight = "1.35";
        edition.style.padding = "0 4px";
        edition.style.overflowWrap = "anywhere";
    } else if (sticker.owner === "other") {
        edition.textContent = "HISTORICAL COLLECTION";
    } else {
        edition.textContent = "COLLECTOR EDITION";
    }

    /* KOLEKCJA INNE — celowo bez wspólnego renderera tablic.
       Każdy historyczny egzemplarz dostanie później własny wzór. */
    let plate = document.createElement("div");
    if (sticker.owner === "other") {
        const country = String(sticker.country || "").toUpperCase();
        const period = String(sticker.historical_period || "").replace(/\\s/g, "");
        const countryName = typeof getGlobalCountryLabel === "function"
            ? getGlobalCountryLabel(country)
            : country;

        // Dwa pierwsze, indywidualnie odwzorowane egzemplarze historyczne.
        if (country === "SE" && period === "1994–2001") {
            plate.className = "other-plate-preview other-plate--sweden-1994";
            plate.setAttribute("aria-label", "Szwedzka tablica JPT 289 z lat 1994–2001");
            const left = document.createElement("span");
            left.className = "other-plate-main";
            left.textContent = "JPT";
            const emblem = document.createElement("span");
            emblem.className = "other-plate-emblem";
            emblem.textContent = "✦";
            const right = document.createElement("span");
            right.className = "other-plate-main";
            right.textContent = "289";
            plate.append(left, emblem, right);
        } else if (country === "PL" && period === "1976–2000") {
            plate.className = "other-plate-preview other-plate--poland-1976";
            plate.setAttribute("aria-label", "Polska czarna tablica SMA 5666 z lat 1976–2000");
            const letters = document.createElement("span");
            letters.className = "other-plate-main";
            letters.textContent = "SMA";
            const numbers = document.createElement("span");
            numbers.className = "other-plate-main";
            numbers.textContent = "5666";
            plate.append(letters, numbers);
        } else {
            plate.className = "other-object-preview";
            plate.setAttribute("aria-label", "Indywidualny wygląd egzemplarza do uzupełnienia");
            const mark = document.createElement("span");
            mark.className = "other-object-mark";
            mark.textContent = "EGZEMPLARZ HISTORYCZNY";
            const details = document.createElement("strong");
            details.className = "other-object-period";
            details.textContent = [countryName, sticker.historical_period].filter(Boolean).join(" · ");
            plate.append(mark, details);
        }
    } else {
        const renderedPlate = createRegistrationPlate(sticker, {
            signMode: "international",
            longNumberMode: "spacing"
        });
        plate = renderedPlate;
    }

    /* MIEJSCE POCHODZENIA */

    const originSection = document.createElement("div");
    originSection.className = "sticker-origin-section";

    const originLabel = document.createElement("div");
    originLabel.className = "sticker-section-label";
    originLabel.textContent = "MIEJSCE POCHODZENIA";

    const origin = document.createElement("div");
    origin.className = "plate-origin";

    let originText = sticker.origin;

    if (!originText) {
        originText =
            findCity(
                sticker.country,
                sticker.plate,
                sticker.department || ""
            ) || "";
    }

    origin.textContent = originText;

    if (sticker.owner !== "other") {
        originSection.appendChild(originLabel);
        originSection.appendChild(origin);
    }

    /* INFORMACJE O ZNALEZIENIU */

    const meta = document.createElement("div");
    meta.className = "sticker-meta";

    const found = document.createElement("div");
    found.className = "sticker-location";

    const foundLabel = document.createElement("span");
    foundLabel.className = "sticker-meta-label";
    foundLabel.textContent = "ZNALEZIONA W";

    const foundValue = document.createElement("strong");
    foundValue.className = "sticker-meta-value";

    const foundLocation = String(sticker.location || "").trim();
    const foundCountry = String(sticker.location_country || "").trim().toUpperCase();
    const alreadyHasFlag = /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(foundLocation);
    const foundFlag = foundCountry && typeof getGlobalCountryFlag === "function"
        ? getGlobalCountryFlag(foundCountry)
        : "";

    // Flaga dotyczy kraju znalezienia, nie kraju rejestracji tablicy.
    // Zachowujemy emoji już wpisane w starszych rekordach.
    foundValue.textContent = foundLocation
        ? (alreadyHasFlag || !foundFlag ? foundLocation : foundLocation + " " + foundFlag)
        : "—";

    found.appendChild(foundLabel);
    found.appendChild(foundValue);

    /* ODLEGŁOŚĆ */

    const distance = document.createElement("div");
    distance.className = "sticker-distance";

    const distanceLabel = document.createElement("span");
    distanceLabel.className = "sticker-meta-label";
    distanceLabel.textContent = "ODLEGŁOŚĆ";

    const distanceValue = document.createElement("strong");
    distanceValue.className = "sticker-meta-value";

    if (
        typeof sticker.kilometers === "number" &&
        Number.isFinite(sticker.kilometers)
    ) {
        distanceValue.textContent = sticker.kilometers + " km";
    } else {
        distanceValue.textContent = "—";
    }

    distance.appendChild(distanceLabel);
    distance.appendChild(distanceValue);

    meta.appendChild(found);
    if (sticker.owner !== "other") meta.appendChild(distance);

    /* RZADKOŚĆ KARTY */

    const stars = document.createElement("div");
    stars.className = "sticker-stars";

    if (sticker.owner === "other") {
        stars.classList.add("sticker-stars--other");
        stars.textContent = "🕰️";
        stars.title = "Karta z kolekcji Inne";
    } else if (sticker.owner === "special") {

        stars.classList.add("sticker-stars--vip");
        stars.textContent = "💎💎💎💎💎";
        stars.title = "Karta VIP";

    } else if (sticker.owner === "guest") {

        stars.classList.add("sticker-stars--guest");
        stars.textContent = "❤️❤️❤️❤️❤️";
        stars.title = "Karta GUEST";

    } else {

        const country = String(sticker.country || "").toUpperCase();
        const fixedStars = typeof getFixedCountryStars === "function"
            ? getFixedCountryStars(country)
            : null;
        const fallbackStars = typeof getFallbackCountryStars === "function"
            ? getFallbackCountryStars(country)
            : null;

        // Stałe poziomy krajów mają pierwszeństwo przed wartością
        // zapisaną wcześniej na karcie. Nie wymaga to migracji Supabase.
        const displayedStars = fixedStars !== null
            ? fixedStars
            : fallbackStars !== null
                ? fallbackStars
                : sticker.stars;

        const hasCalculatedDistance =
            sticker.kilometers !== null &&
            sticker.kilometers !== undefined &&
            String(sticker.kilometers).trim() !== "" &&
            Number.isFinite(Number(sticker.kilometers)) &&
            fixedStars === null &&
            fallbackStars === null;

        if (
            typeof displayedStars === "number" &&
            displayedStars > 0
        ) {

            stars.classList.add(
                hasCalculatedDistance
                    ? "sticker-stars--gold"
                    : "sticker-stars--silver"
            );
            stars.textContent = "★".repeat(displayedStars);
            stars.title = hasCalculatedDistance
                ? "Rzadkość obliczona na podstawie odległości"
                : "Rzadkość przypisana ręcznie";

        } else {

            stars.textContent = "—";
        }
    }

    /* DOLNY RZĄD — EDYCJA, GWIAZDKI, USUWANIE */

    const bottomRow = document.createElement("div");
    bottomRow.className = "sticker-bottom-row";

    const cardActions = createStickerActions(sticker);
    bottomRow.appendChild(cardActions.editButton);
    bottomRow.appendChild(stars);
    bottomRow.appendChild(cardActions.deleteButton);

    /* PRZEZROCZYSTA KOSZULKA */

    const sleeve = document.createElement("div");
    sleeve.className = "sticker-sleeve";

    /* SKŁADANIE KARTY */

    article.appendChild(header);
    article.appendChild(edition);
    article.appendChild(plate);
    article.appendChild(originSection);
    article.appendChild(meta);
    article.appendChild(bottomRow);
    article.appendChild(sleeve);

    return article;
}

/* =========================================================
   AKCJE I KOLORY KART
   ========================================================= */

/* =========================================================
   PRZYCISKI KARTY — ODDZIELNA WARSTWA NAD KIESZONKĄ
   ========================================================= */

function createStickerActions(sticker) {

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "sticker-edit";
    editButton.hidden = !document.getElementById("sticker-form");
    editButton.textContent = "EDYTUJ";
    editButton.title = "Edytuj tablicę";
    editButton.setAttribute(
        "aria-label",
        "Edytuj tablicę " + sticker.country + " " + sticker.plate
    );

    editButton.addEventListener("click", function () {
        editSticker(sticker);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "sticker-delete";
    deleteButton.textContent = "USUŃ";
    deleteButton.title = "Usuń tablicę";
    deleteButton.setAttribute(
        "aria-label",
        "Usuń tablicę " + sticker.country + " " + sticker.plate
    );

    deleteButton.addEventListener("click", async function () {

        const confirmed = confirm(
            "Usunąć tablicę " +
            sticker.country +
            " " +
            sticker.plate +
            " z kolekcji?"
        );

        if (!confirmed) return;

        deleteButton.disabled = true;

        try {

            await deleteSticker(sticker);

            refreshAlbumView();

        } catch (error) {

            console.error("Błąd usuwania:", error);

            alert(
                "Nie udało się usunąć naklejki z bazy.\n\n" +
                error.message
            );

            deleteButton.disabled = false;
        }
    });

    return { editButton, deleteButton };
}

/* =========================================================
   KOLOR KARTY
   ========================================================= */

function getStickerColorClass(sticker) {

    const stars = Number(sticker.stars);

    if (stars <= 1) {
        return "sticker-brown";
    }

    if (stars === 2) {
        return "sticker-blue";
    }

    if (stars === 3) {
        return "sticker-green";
    }

    if (stars === 4) {
        return "sticker-red";
    }

    return "sticker-black";
}
