/* =========================================================
   ALBUM TABLIC — WSPÓLNY RENDERER TABLIC REJESTRACYJNYCH
   Jedno miejsce dla oznaczeń krajów i struktury tablic.
   ========================================================= */

(function (global) {
    "use strict";

    const COUNTRY_SIGNS = Object.freeze({
        AL: "AL", AD: "AND", AM: "AM", AT: "A", AZ: "AZ",
        BE: "B", BY: "BY", BA: "BIH", BG: "BG", HR: "HR",
        ME: "MNE", CY: "CY", CZ: "CZ", DK: "DK", EE: "EST",
        FI: "FIN", FR: "F", GR: "GR", GE: "GE", ES: "E",
        NL: "NL", IE: "IRL", IS: "IS", KZ: "KZ", XK: "RKS",
        LI: "FL", LT: "LT", LU: "L", LV: "LV", MK: "MK",
        MT: "M", MD: "MD", MC: "MC", DE: "D", NO: "N",
        PL: "PL", PT: "P", RU: "RUS", RO: "RO", SM: "RSM",
        RS: "SRB", SK: "SK", SI: "SLO", CH: "CH", SE: "S",
        TR: "TR", UA: "UA", VA: "V", HU: "H", GB: "UK",
        IT: "I", UZ: "UZ"
    });

    const EU_COUNTRIES = new Set([
        "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI",
        "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
        "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"
    ]);

    const COUNTRY_LAYOUTS = Object.freeze({
        UZ: "uzbekistan",
        IT: "italy-right-strip",
        FR: "department-right"
    });

    function createRegistrationPlate(sticker, options) {
        const settings = options || {};
        const countryCode = String(sticker.country || "").toUpperCase();
        const plateText = String(sticker.plate || "");
        const plate = document.createElement("div");
        plate.className = "plate plate-" + countryCode.toLowerCase();

        const country = document.createElement("div");
        country.className = "plate-country";

        const sign = settings.signMode === "iso"
            ? countryCode
            : (COUNTRY_SIGNS[countryCode] || countryCode);

        if (settings.signMode !== "iso" && EU_COUNTRIES.has(countryCode)) {
            country.classList.add("plate-eu-strip");
        }

        country.textContent = sign;
        if (sign.length >= 3) {
            country.classList.add("plate-country-sign-long");
        }

        const number = document.createElement("div");
        number.className = "plate-number";

        if (COUNTRY_LAYOUTS[countryCode] === "uzbekistan") {
            const match = plateText.match(/^(\d{2})(\s*)(.+)$/);
            if (match) {
                const region = document.createElement("span");
                region.className = "plate-region-prefix";
                region.textContent = match[1];
                number.appendChild(region);
                number.appendChild(document.createTextNode(match[2]));

                const registration = document.createElement("span");
                registration.className = "plate-registration-main";
                registration.textContent = match[3];
                number.appendChild(registration);
            } else {
                number.textContent = plateText || "—";
            }
        } else {
            number.textContent = plateText || "—";
        }

        plate.appendChild(country);
        plate.appendChild(number);

        if (COUNTRY_LAYOUTS[countryCode] === "italy-right-strip") {
            const provinceYear = document.createElement("div");
            provinceYear.className = "plate-it-province-year";
            provinceYear.setAttribute("aria-hidden", "true");
            plate.appendChild(provinceYear);
        }

        if (COUNTRY_LAYOUTS[countryCode] === "department-right" && sticker.department) {
            const department = document.createElement("div");
            department.className = "plate-department";
            department.textContent = sticker.department;
            plate.appendChild(department);
        }

        if (plateText.length > 8) {
            if (settings.longNumberMode === "compact") {
                number.style.setProperty(
                    "font-size",
                    Math.max(8, 13 - (plateText.length - 8) * 0.8) + "px",
                    "important"
                );
                number.style.setProperty("letter-spacing", "0.1px", "important");
                number.style.setProperty("padding-left", "2px", "important");
                number.style.setProperty("padding-right", "2px", "important");
            } else {
                number.style.setProperty("letter-spacing", "0.1px", "important");
                number.style.setProperty("padding-left", "2px", "important");
                number.style.setProperty("padding-right", "2px", "important");
            }
        }

        return plate;
    }

    global.createRegistrationPlate = createRegistrationPlate;
})(window);
