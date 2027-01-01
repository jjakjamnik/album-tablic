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

    if (sticker.owner === "historic") {
        stickerClass = "sticker-historic";
    } else if (sticker.owner === "special") {
        stickerClass = "sticker-gold";
    } else if (sticker.owner === "guest") {
        stickerClass = "sticker-purple";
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

    const photoChangeButton = document.createElement("button");
    photoChangeButton.type = "button";
    photoChangeButton.className = "sticker-photo-change";
    photoChangeButton.textContent = "✎";
    photoChangeButton.hidden = true;
    photoChangeButton.title = "Zmień zdjęcie tej karty";

    if (typeof window.initializePrivateStickerPhoto === "function") {
        window.initializePrivateStickerPhoto(sticker, photoIndicator, photoChangeButton);
    } else {
        photoIndicator.disabled = true;
        photoChangeButton.disabled = true;
    }

    header.appendChild(collectionName);
    header.appendChild(photoIndicator);
    header.appendChild(photoChangeButton);
    header.appendChild(countryCode);

    /* OZNACZENIE EDYCJI */

    const edition = document.createElement("div");
    edition.className = "sticker-edition";

    if (sticker.owner === "historic") {
        edition.textContent = "HISTORIC EDITION";
    } else if (sticker.owner === "special") {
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
    } else {
        edition.textContent = "COLLECTOR EDITION";
    }

    const plate = createRegistrationPlate(sticker, {
        signMode: "international",
        longNumberMode: "spacing"
    });

    // Karty historyczne mają własne, archiwalne warianty tablic.
    // Nie zmieniamy konfiguracji współczesnych tablic PL ani SE.
    if (sticker.owner === "historic") {
        const historicCountry = String(sticker.country || "").toUpperCase();
        const panel = plate.querySelector(".plate-country");
        const number = plate.querySelector(".plate-number");
        const setPlateStyle = (element, property, value) => {
            if (element) element.style.setProperty(property, value, "important");
        };

        plate.classList.add("plate-historic", "plate-historic-" + historicCountry.toLowerCase());
        setPlateStyle(plate, "border", "2px solid #252525");
        setPlateStyle(plate, "border-radius", "3px");
        setPlateStyle(plate, "box-shadow", "0 2px 5px rgba(0,0,0,.2)");

        if (historicCountry === "PL") {
            // Dawna polska tablica: jednolite czarne pole, białe znaki, bez pasów i ozdobników.
            if (panel) panel.remove();
            setPlateStyle(plate, "background", "#080808");
            setPlateStyle(plate, "background-image", "none");
            setPlateStyle(plate, "border-color", "#080808");
            setPlateStyle(number, "flex", "1 1 100%");
            setPlateStyle(number, "width", "100%");
            setPlateStyle(number, "background", "#080808");
            setPlateStyle(number, "background-image", "none");
            setPlateStyle(number, "color", "#fff");
            setPlateStyle(number, "font-weight", "700");
            setPlateStyle(number, "text-shadow", "none");
        } else if (historicCountry === "SE") {
            // Dawna szwedzka tablica 1994–2001: płaska biała płyta,
            // grubszy druk i pionowa naklejka kontrolna pośrodku.
            if (panel) panel.remove();
            setPlateStyle(plate, "background", "#fbfcfd");
            setPlateStyle(plate, "border-color", "#aeb8c0");
            setPlateStyle(number, "background", "#fbfcfd");
            setPlateStyle(number, "color", "#111");
            setPlateStyle(number, "text-shadow", "none");
            setPlateStyle(number, "display", "flex");
            setPlateStyle(number, "align-items", "center");
            setPlateStyle(number, "justify-content", "center");
            setPlateStyle(number, "gap", "4px");
            setPlateStyle(number, "font-family", "Tratex, Arial, sans-serif");
            setPlateStyle(number, "font-weight", "800");
            setPlateStyle(number, "letter-spacing", "0");
            const groups = String(sticker.plate || "").trim().match(/^(?:([A-ZÅÄÖ]+)\s*(\d+)|(\d+)\s*([A-ZÅÄÖ]+))$/i);
            if (groups) {
                const first = document.createElement("span");
                const second = document.createElement("span");
                first.textContent = groups[1] || groups[3];
                second.textContent = groups[2] || groups[4];
                const mark = document.createElement("span");
                mark.className = "plate-historic-se-mark";
                mark.setAttribute("aria-label", "Szwedzki znak kontrolny");
                const crowns = document.createElement("span");
                crowns.className = "plate-historic-se-crowns";
                crowns.textContent = "♛♛\n♛";
                setPlateStyle(mark, "display", "inline-flex");
                setPlateStyle(mark, "flex", "0 0 10px");
                setPlateStyle(mark, "width", "10px");
                setPlateStyle(mark, "height", "18px");
                setPlateStyle(mark, "box-sizing", "border-box");
                setPlateStyle(mark, "align-items", "center");
                setPlateStyle(mark, "justify-content", "center");
                setPlateStyle(mark, "border", "1px solid #236e70");
                setPlateStyle(mark, "border-radius", "1px");
                setPlateStyle(mark, "background", "#3faeaa");
                setPlateStyle(mark, "color", "#123f43");
                setPlateStyle(mark, "font-family", "Georgia, serif");
                setPlateStyle(mark, "font-size", "9px");
                setPlateStyle(mark, "font-weight", "700");
                setPlateStyle(mark, "line-height", "1");
                setPlateStyle(crowns, "display", "block");
                setPlateStyle(crowns, "white-space", "pre-line");
                setPlateStyle(crowns, "font-size", "3px");
                setPlateStyle(crowns, "line-height", "4px");
                setPlateStyle(crowns, "letter-spacing", "-1px");
                setPlateStyle(crowns, "text-align", "center");
                setPlateStyle(crowns, "transform", "scaleX(.9)");
                mark.appendChild(crowns);
                number.replaceChildren(first, mark, second);
            }
        }
    }

    /* MIEJSCE POCHODZENIA */

    const originSection = document.createElement("div");
    originSection.className = "sticker-origin-section";

    const originLabel = document.createElement("div");
    originLabel.className = "sticker-section-label";
    originLabel.textContent = sticker.owner === "historic" ? "KRAJ / OKRES" : "MIEJSCE POCHODZENIA";

    const origin = document.createElement("div");
    origin.className = "plate-origin";

    let originText;

    if (sticker.owner === "historic") {
        const historicName = typeof getGlobalCountryName === "function"
            ? getGlobalCountryName(sticker.country)
            : sticker.country;
        originText = historicName + " · " + (sticker.historical_period || "—");
    } else {
        originText = sticker.origin;

        if (!originText) {
            originText = sticker.country === "EG"
                ? "Egipt"
                : findCity(
                    sticker.country,
                    sticker.plate,
                    sticker.department || ""
                ) || "";
        }
    }

    origin.textContent = originText;

    originSection.appendChild(originLabel);
    originSection.appendChild(origin);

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
    if (sticker.owner !== "historic") meta.appendChild(distance);

    /* RZADKOŚĆ KARTY */

    const stars = document.createElement("div");
    stars.className = "sticker-stars";

    if (sticker.owner === "historic") {

        stars.classList.add("sticker-stars--historic");
        stars.textContent = "🕰️".repeat(5);
        stars.title = "Karta historyczna — oznaczenie okresu";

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
