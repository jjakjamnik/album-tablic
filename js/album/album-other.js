/* =========================================================
   KOLEKCJA INNE — INDYWIDUALNY WYGLĄD TABLIC
   Sama tablica ma własny wariant, ale korzysta z dokładnie
   tych samych wymiarów i bazowej klasy .plate co pozostałe kraje.
   ========================================================= */

(function () {
    "use strict";

    function createOtherCollectionPlate(sticker) {
        const country = String(sticker.country || "").toUpperCase();
        const plateText = String(sticker.plate || "").trim();
        const plate = document.createElement("div");

        plate.className = "plate other-registration-plate other-registration-plate--" +
            (country === "SE" ? "sweden" : country === "PL" ? "poland" : "historic");
        plate.setAttribute(
            "aria-label",
            plateText + (sticker.historical_period ? ", " + sticker.historical_period : "")
        );

        if (country === "SE") {
            const match = plateText.match(/^([A-ZÅÄÖ]+)\s*(\d+)$/i);
            if (match) {
                const letters = document.createElement("span");
                letters.className = "plate-number other-registration-number";
                letters.textContent = match[1].toUpperCase();

                const emblem = document.createElement("span");
                emblem.className = "other-plate-emblem";
                emblem.setAttribute("aria-hidden", "true");
                emblem.textContent = "◉";

                const digits = document.createElement("span");
                digits.className = "plate-number other-registration-number";
                digits.textContent = match[2];

                plate.append(letters, emblem, digits);
            } else {
                const number = document.createElement("span");
                number.className = "plate-number other-registration-number";
                number.textContent = plateText || "—";
                plate.appendChild(number);
            }
        } else {
            const number = document.createElement("span");
            number.className = "plate-number other-registration-number";
            number.textContent = plateText || "—";
            plate.appendChild(number);
        }

        return plate;
    }

    window.createOtherCollectionPlate = createOtherCollectionPlate;
})();
