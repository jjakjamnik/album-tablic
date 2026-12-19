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
        const plate = document.createElement("div");
        const country = String(sticker.country || "").toUpperCase();
        const period = normalizePeriod(sticker.historical_period);

        if (country === "SE" && period === "1994–2001") {
            plate.className = "other-plate-preview other-plate--sweden-1994";
            plate.setAttribute("aria-label", "Szwedzka tablica JPT 289 z lat 1994–2001");
            const letters = document.createElement("span");
            letters.className = "other-plate-main";
            letters.textContent = sticker.plate || "JPT";
            const emblem = document.createElement("span");
            emblem.className = "other-plate-emblem";
            emblem.textContent = "✦";
            const numbers = document.createElement("span");
            numbers.className = "other-plate-main";
            numbers.textContent = "289";
            plate.append(letters, emblem, numbers);
            return plate;
        }

        if (country === "PL" && period === "1976–2000") {
            plate.className = "other-plate-preview other-plate--poland-1976";
            plate.setAttribute("aria-label", "Polska czarna tablica SMA 5666 z lat 1976–2000");
            const letters = document.createElement("span");
            letters.className = "other-plate-main";
            letters.textContent = "SMA";
            const numbers = document.createElement("span");
            numbers.className = "other-plate-main";
            numbers.textContent = "5666";
            plate.append(letters, numbers);
            return plate;
        }

        plate.className = "other-object-preview";
        const mark = document.createElement("span");
        mark.className = "other-object-mark";
        mark.textContent = "EGZEMPLARZ HISTORYCZNY";
        const details = document.createElement("strong");
        details.className = "other-object-period";
        const countryName = typeof getGlobalCountryLabel === "function"
            ? getGlobalCountryLabel(country)
            : country;
        details.textContent = [countryName, sticker.historical_period].filter(Boolean).join(" · ");
        plate.append(mark, details);
        return plate;
    }

    window.createOtherCollectionPlate = createOtherCollectionPlate;
})();
