/* =========================================================
   KOLEKCJA INNE — NIEZALEŻNY RENDERER EGZEMPLARZY
   Nie korzysta z konfiguracji ani geometrii zwykłych tablic.
   ========================================================= */

(function () {
    "use strict";

    function normalizePeriod(value) {
        return String(value || "").replace(/\s+/g, "");
    }

    function createOtherCollectionPlate(sticker) {
        const country = String(sticker.country || "").toUpperCase();
        const plate = document.createElement("div");
        plate.className = "plate other-registration-plate other-registration-plate--" +
            (country === "SE" ? "sweden" : country === "PL" ? "poland" : "historic");
        plate.setAttribute("aria-label", String(sticker.plate || "") + ", " + (sticker.historical_period || ""));

        if (country === "SE") {
            const letters = document.createElement("div");
            letters.className = "plate-number other-registration-number";
            letters.textContent = "JPT";
            const emblem = document.createElement("div");
            emblem.className = "other-plate-emblem";
            emblem.textContent = "✦";
            const digits = document.createElement("div");
            digits.className = "plate-number other-registration-number";
            digits.textContent = "289";
            plate.append(letters, emblem, digits);
        } else if (country === "PL") {
            const number = document.createElement("div");
            number.className = "plate-number other-registration-number";
            number.textContent = "SMA 5666";
            plate.append(number);
        } else {
            const number = document.createElement("div");
            number.className = "plate-number other-registration-number";
            number.textContent = sticker.plate || "—";
            plate.append(number);
        }
        return plate;
    }

    window.createOtherCollectionPlate = createOtherCollectionPlate;
})();
