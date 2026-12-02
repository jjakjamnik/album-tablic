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
   TWORZENIE KARTY
   ========================================================= */

function createStickerCard(sticker, cardNumber) {

    const article = document.createElement("article");

    let stickerClass = getStickerColorClass(sticker);

    if (sticker.owner === "special") {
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
    } else {
        edition.textContent = "COLLECTOR EDITION";
    }

    /* TABLICA REJESTRACYJNA */

    const plate = document.createElement("div");

    plate.className =
        "plate plate-" +
        sticker.country.toLowerCase();

    const country = document.createElement("div");
    country.className = sticker.country === "PL"
        ? "plate-country plate-country-pl"
        : "plate-country";

    if (sticker.country === "PL") {
        // Polski pas UE ma jeden, jawny zestaw elementów:
        // godło UE oraz oznaczenie PL — bez nakładających się pseudo-flag.
        const euEmblem = document.createElement("img");
        euEmblem.className = "plate-country-eu";
        euEmblem.src = "./plates/eu-stars.svg";
        euEmblem.alt = "12 gwiazd Unii Europejskiej";
        euEmblem.draggable = false;

        const countryMark = document.createElement("img");
        countryMark.className = "plate-country-code";
        countryMark.src = "./plates/pl-mark.svg";
        countryMark.alt = "PL";
        countryMark.draggable = false;

        country.appendChild(euEmblem);
        country.appendChild(countryMark);
    } else {
        country.textContent = sticker.country;
    }

    const number = document.createElement("div");
    number.className = "plate-number";
    number.textContent = sticker.plate;

    // Długie numery (np. z dodatkowym prefiksem) dopasuj do szerokości
    // tablicy, zamiast pozwolić, by ostatnie znaki zostały obcięte.
    const plateLength = String(sticker.plate || "").length;
    if (sticker.country !== "PL" && plateLength > 8) {
        number.style.setProperty(
            "font-size",
            Math.max(8, 13 - (plateLength - 8) * 0.8) + "px",
            "important"
        );
        number.style.setProperty("letter-spacing", "0.1px", "important");
        number.style.setProperty("padding-left", "2px", "important");
        number.style.setProperty("padding-right", "2px", "important");
    }

    plate.appendChild(country);
    plate.appendChild(number);

    if (sticker.country === "FR" && sticker.department) {

        const department = document.createElement("div");
        department.className = "plate-department";
        department.textContent = sticker.department;

        plate.appendChild(department);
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
    foundValue.textContent = sticker.location || "—";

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
    meta.appendChild(distance);

    /* RZADKOŚĆ KARTY */

    const stars = document.createElement("div");
    stars.className = "sticker-stars";

    if (sticker.owner === "special") {

        stars.textContent = "★★★★★";

    } else if (sticker.owner === "guest") {

        stars.textContent = "❤️❤️❤️❤️❤️";

    } else if (
        typeof sticker.stars === "number" &&
        sticker.stars > 0
    ) {

        stars.textContent = "★".repeat(sticker.stars);

    } else {

        stars.textContent = "—";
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
