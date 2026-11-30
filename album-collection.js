/* =========================================================
   ALBUM TABLIC — KOLEKCJA
   Liczniki krajów, statusy, duplikaty i operacje na kartach.
   ========================================================= */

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
