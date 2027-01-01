/* =========================================================
   ALBUM TABLIC — WSPÓLNY RENDERER TABLIC REJESTRACYJNYCH
   Struktura: panel lewy | białe pole numeru | panel prawy.
   Wspólny panel kraju + krajowe ustawienia numeru pochodzą z PlateSystem.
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
        TR: "TR", UA: "UA", VA: "V", HU: "H", GB: "GB",
        IT: "I", UZ: "UZ"
    });

    function applySharedCountryPanel(plate, country, countryCode, sign) {
        const defaults = global.PlateSystem && global.PlateSystem.defaults;
        const base = defaults && defaults.panel ? defaults.panel : {};
        const countryConfig = global.PlateSystem && global.PlateSystem.get(countryCode);
        const panel = Object.assign({}, base, countryConfig && countryConfig.panel || {});
        const mobile = global.matchMedia && global.matchMedia("(max-width: 520px)").matches;
        const width = mobile ? (panel.mobileWidth || 22) : (panel.width || 25);
        const markWidth = panel.markWidth || 14;
        const markHeight = panel.markHeight || 12;
        const isStarMark = panel.mark === "eu";

        country.classList.add("plate-config-managed");
        country.classList.toggle("plate-eu-strip", isStarMark);
        country.replaceChildren();

        if (panel.enabled === false) {
            country.style.setProperty("display", "none", "important");
            return false;
        }

        const mark = global.document.createElement("span");
        mark.className = "plate-country-mark";
        if (panel.mark === "none") {
            setImportant(mark, "display", "none");
        } else if (isStarMark) {
            mark.classList.add("plate-country-mark--eu");
        } else {
            mark.classList.add("plate-country-mark--flag");
            setImportant(mark, "background-image", 'url("https://flagcdn.com/w20/' + countryCode.toLowerCase() + '.png")');
        }
        setImportant(mark, "width", markWidth + "px");
        setImportant(mark, "height", markHeight + "px");
        setImportant(mark, "flex", "0 0 " + markHeight + "px");
        setImportant(mark, "background-repeat", "no-repeat");
        setImportant(mark, "background-position", "center");
        setImportant(mark, "background-size", "contain");

        const codeLabel = global.document.createElement("span");
        codeLabel.className = "plate-country-code";
        codeLabel.textContent = sign;
        setImportant(codeLabel, "color", panel.codeColor || panel.color || "#fff");
        setImportant(codeLabel, "height", "8px");
        setImportant(codeLabel, "line-height", "8px");
        setImportant(codeLabel, "font-size", (panel.codeFontSize || 8) + "px");
        if (panel.showCode !== false) {
            country.append(mark, codeLabel);
        } else {
            country.append(mark);
        }

        setImportant(country, "position", "relative");
        setImportant(country, "display", "flex");
        setImportant(country, "flex-direction", "column");
        setImportant(country, "align-items", "center");
        setImportant(country, "justify-content", "center");
        setImportant(country, "gap", (panel.gap === undefined ? 2 : panel.gap) + "px");
        setImportant(country, "flex", "0 0 " + width + "px");
        setImportant(country, "width", width + "px");
        setImportant(country, "min-width", width + "px");
        setImportant(country, "max-width", width + "px");
        setImportant(country, "height", "100%");
        setImportant(country, "margin", "0");
        setImportant(country, "padding", "1px 0");
        setImportant(country, "box-sizing", "border-box");
        setImportant(country, "overflow", "hidden");
        setImportant(country, "background", panel.background || "#06408f");
        setImportant(country, "color", panel.color || "#fff");
        setImportant(country, "border", "0");
        setImportant(country, "border-right", panel.side === "right" ? "0" : (panel.borderRight || "1px solid rgba(0,0,0,.32)"));
        setImportant(country, "border-left", panel.side === "right" ? (panel.borderLeft || "1px solid rgba(0,0,0,.32)") : "0");
        setImportant(country, "font-family", "Arial, sans-serif");
        setImportant(country, "font-size", (panel.codeFontSize || 8) + "px");
        setImportant(country, "font-weight", "700");
        setImportant(country, "letter-spacing", "0");
        setImportant(country, "line-height", "1");
        setImportant(country, "text-align", "center");

        if (panel.side === "right") {
            setImportant(country, "order", "2");
            plate.dataset.platePanelSide = "right";
        } else {
            setImportant(country, "order", "0");
            plate.dataset.platePanelSide = "left";
        }
        plate.dataset.countryCode = countryCode;
        plate.dataset.platePanelWidth = String(panel.width || 25);
        plate.dataset.platePanelMobileWidth = String(panel.mobileWidth || 22);
        return true;
    }


    function setImportant(element, property, value) {
        if (value !== undefined && value !== null && value !== "") {
            element.style.setProperty(property, String(value), "important");
        }
    }

    function getTransformScale(transform) {
        if (!transform || transform === "none") return 1;
        const matrix = transform.match(/^matrix\(([^)]+)\)$/);
        if (matrix) {
            const values = matrix[1].split(",").map(Number);
            return Number.isFinite(values[0]) ? Math.abs(values[0]) : 1;
        }
        return 1;
    }

    function fitNumberToWhiteArea(plate, number, config) {
        if (!number || !number.isConnected) return;

        const available = number.clientWidth;
        if (available < 1) return;

        const mobileViewport = global.matchMedia && global.matchMedia("(max-width: 520px)").matches;
        const configuredFontSize = config && config.number
            ? (mobileViewport && config.number.mobileFontSize
                ? config.number.mobileFontSize : config.number.fontSize)
            : null;

        if (configuredFontSize) {
            number.dataset.plateBaseFontSize = String(configuredFontSize);
        } else if (!number.dataset.plateBaseFontSize) {
            number.dataset.plateBaseFontSize =
                String(parseFloat(global.getComputedStyle(number).fontSize) || 13);
        }
        if (!number.dataset.plateBaseTransform) {
            number.dataset.plateBaseTransform =
                global.getComputedStyle(number).transform || "none";
        }

        const baseFontSize = Number(number.dataset.plateBaseFontSize);
        const baseScale = getTransformScale(number.dataset.plateBaseTransform);
        const minFontSize = Number(
            (config && config.number && config.number.minFontSize) ||
            (global.PlateSystem && global.PlateSystem.defaults.number.minFontSize) || 8
        );

        setImportant(number, "font-size", baseFontSize + "px");
        setImportant(number, "transform", number.dataset.plateBaseTransform);
        setImportant(number, "transform-origin", "center center");
        setImportant(number, "white-space", "nowrap");
        setImportant(number, "overflow", "visible");
        setImportant(number, "min-width", "0");
        const horizontalPadding = config && config.number
            ? config.number.horizontalPadding
            : (global.PlateSystem && global.PlateSystem.defaults.number.horizontalPadding);
        const paddingLeft = config && config.number && config.number.paddingLeft !== undefined
            ? config.number.paddingLeft : (horizontalPadding === undefined ? 2 : horizontalPadding);
        const paddingRight = config && config.number && config.number.paddingRight !== undefined
            ? config.number.paddingRight : (horizontalPadding === undefined ? 2 : horizontalPadding);
        setImportant(number, "padding-left", paddingLeft + "px");
        setImportant(number, "padding-right", paddingRight + "px");

        let contentWidth = number.scrollWidth;
        if (!contentWidth) return;

        /* Najpierw zmniejszamy font, ale nie schodzimy poniżej minimum. */
        if (!number.children.length && contentWidth * baseScale > available) {
            const ratio = available / (contentWidth * baseScale);
            const nextSize = Math.max(minFontSize, baseFontSize * ratio * 0.97);
            setImportant(number, "font-size", nextSize.toFixed(2) + "px");
            contentWidth = number.scrollWidth;
        }

        /* Jeżeli sam font nie wystarczy, ściskamy poziomo wyłącznie zawartość.
           Transform obejmuje również warianty z mniejszym prefiksem regionu. */
        const visualWidth = contentWidth * baseScale;
        if (visualWidth > available) {
            const finalScale = baseScale * (available / visualWidth) * 0.985;
            setImportant(number, "transform", "scaleX(" + finalScale.toFixed(4) + ")");
        }
    }

    function scheduleNumberFit(plate, number, config) {
        const run = function () {
            fitNumberToWhiteArea(plate, number, config);
        };

        global.requestAnimationFrame(run);
        if (global.document.fonts && global.document.fonts.ready) {
            global.document.fonts.ready.then(run).catch(function () {});
        }
        if ("ResizeObserver" in global && !plate._plateFitObserver) {
            plate._plateFitObserver = new global.ResizeObserver(run);
            plate._plateFitObserver.observe(plate);
        }
    }

    function applyCountryConfig(plate, country, number, code, config) {
        config = config || {};
        const numberStyle = config.number;
        plate.classList.add("plate-config-managed");

        if (numberStyle) {
            setImportant(number, "font-family", numberStyle.fontFamily);
            const mobileFontSize = global.matchMedia && global.matchMedia("(max-width: 520px)").matches
                ? numberStyle.mobileFontSize : null;
            setImportant(number, "font-size", (mobileFontSize || numberStyle.fontSize || 20) + "px");
            setImportant(number, "font-weight", numberStyle.fontWeight || 400);
            setImportant(number, "letter-spacing", numberStyle.letterSpacing || "0");
            if (numberStyle.transform) setImportant(number, "transform", numberStyle.transform);
            setImportant(number, "color", numberStyle.color || "#101010");
            setImportant(number, "text-shadow", "none");
            if (numberStyle.paddingLeft !== undefined) setImportant(number, "padding-left", numberStyle.paddingLeft + "px");
            if (numberStyle.paddingRight !== undefined) setImportant(number, "padding-right", numberStyle.paddingRight + "px");

            const registrationMain = number.querySelector(".plate-registration-main");
            if (registrationMain) {
                setImportant(registrationMain, "font-family", numberStyle.fontFamily);
                setImportant(registrationMain, "font-size", numberStyle.fontSize + "px");
                setImportant(registrationMain, "font-weight", numberStyle.fontWeight || 400);
                setImportant(registrationMain, "letter-spacing", numberStyle.letterSpacing || "0");
                setImportant(registrationMain, "color", numberStyle.color || "#101010");
            }

            if (numberStyle.regionPrefixFontSize) {
                const prefix = number.querySelector(".plate-region-prefix");
                if (prefix) {
                    setImportant(prefix, "font-size", numberStyle.regionPrefixFontSize + "px");
                    setImportant(prefix, "font-family", numberStyle.fontFamily);
                    setImportant(prefix, "letter-spacing", numberStyle.regionPrefixLetterSpacing || numberStyle.letterSpacing || "0");
                }
            }

            if (numberStyle.offsetY) {
                setImportant(number, "position", "relative");
                setImportant(number, "top", numberStyle.offsetY + "px");
            }
        }

        if (config.plateBackground) {
            setImportant(plate, "background", config.plateBackground);
        }

        if (config.frame) {
            setImportant(plate, "border", config.frame.border);
            setImportant(plate, "border-radius", config.frame.radius || "3px");
            setImportant(plate, "box-shadow", config.frame.boxShadow);
        }

        scheduleNumberFit(plate, number, config);
    }

    function refreshConfiguredPanelWidths() {
        const mobile = global.matchMedia && global.matchMedia("(max-width: 520px)").matches;
        const defaults = global.PlateSystem && global.PlateSystem.defaults;
        const panelDefaults = defaults && defaults.panel ? defaults.panel : {};
        const defaultWidth = mobile ? (panelDefaults.mobileWidth || 22) : (panelDefaults.width || 25);

        global.document.querySelectorAll(".plate[data-plate-panel-width]").forEach(function (plate) {
            const panel = plate.querySelector(".plate-country");
            const number = plate.querySelector(".plate-number");
            if (!panel || !number) return;
            const width = Number(mobile ? plate.dataset.platePanelMobileWidth : plate.dataset.platePanelWidth) || defaultWidth;
            setImportant(panel, "flex", "0 0 " + width + "px");
            setImportant(panel, "width", width + "px");
            setImportant(panel, "min-width", width + "px");
            setImportant(panel, "max-width", width + "px");
            if (plate.dataset.platePanelSide === "right") {
                setImportant(panel, "order", "2");
            } else {
                setImportant(panel, "order", "0");
            }
            const code = plate.dataset.countryCode || "";
            const config = global.PlateSystem ? global.PlateSystem.get(code) : null;
            if (config && config.layout && config.layout.rightPanel) {
                const rightConfig = config.layout.rightPanel;
                const rightPanel = plate.querySelector("." + rightConfig.className);
                if (rightPanel) {
                    const rightWidth = mobile && rightConfig.mobileWidth ? rightConfig.mobileWidth : rightConfig.width;
                    if (rightWidth) {
                        setImportant(rightPanel, "flex", "0 0 " + rightWidth + "px");
                        setImportant(rightPanel, "width", rightWidth + "px");
                        setImportant(rightPanel, "min-width", rightWidth + "px");
                        setImportant(rightPanel, "max-width", rightWidth + "px");
                    }
                }
            }
            scheduleNumberFit(plate, number, config);
        });
    }

    if (!global._platePanelResizeBound) {
        global._platePanelResizeBound = true;
        global.addEventListener("resize", refreshConfiguredPanelWidths, { passive: true });
    }

    function createRegistrationPlate(sticker, options) {
        const settings = options || {};
        const countryCode = String(sticker.country || "").toUpperCase();
        const plateText = String(sticker.plate || "");
        const config = global.PlateSystem ? global.PlateSystem.get(countryCode) : null;

        // Egipt: osobny układ z beżowym nagłówkiem i dwoma polami znaków.
        if (countryCode === "EG" && config && config.layout && config.layout.kind === "egypt") {
            const egyptPlate = document.createElement("div");
            egyptPlate.className = "plate plate-eg plate-egypt";
            const important = (el, prop, value) => setImportant(el, prop, value);

            important(egyptPlate, "display", "flex");
            important(egyptPlate, "flex-direction", "column");
            important(egyptPlate, "height", "34px");
            important(egyptPlate, "min-height", "34px");
            important(egyptPlate, "flex", "0 0 34px");
            important(egyptPlate, "width", "100%");
            important(egyptPlate, "min-width", "0");
            important(egyptPlate, "overflow", "hidden");
            important(egyptPlate, "box-sizing", "border-box");
            important(egyptPlate, "border", "1px solid #222");
            important(egyptPlate, "border-radius", "3px");
            important(egyptPlate, "background", "#fff");
            important(egyptPlate, "box-shadow", "0 2px 5px rgba(15,20,17,.22)");

            const top = document.createElement("div");
            top.className = "plate-egypt-top";
            important(top, "display", "flex");
            important(top, "flex", "0 0 11px");
            important(top, "height", "11px");
            important(top, "align-items", "center");
            important(top, "justify-content", "space-between");
            important(top, "padding", "0 7%");
            important(top, "box-sizing", "border-box");
            important(top, "background", "#e7d6a5");
            important(top, "color", "#171717");
            important(top, "font-family", "Arial, sans-serif");
            important(top, "font-size", "7px");
            important(top, "font-weight", "700");
            important(top, "line-height", "1");

            const english = document.createElement("span");
            english.textContent = "EGYPT";
            const arabicCountry = document.createElement("span");
            arabicCountry.textContent = "مصر";
            arabicCountry.setAttribute("dir", "rtl");
            important(arabicCountry, "font-family", '"Noto Naskh Arabic", "Arial", sans-serif');
            important(arabicCountry, "font-size", "8px");
            top.append(english, arabicCountry);

            const body = document.createElement("div");
            body.className = "plate-egypt-body";
            important(body, "display", "flex");
            important(body, "flex", "1 1 auto");
            important(body, "min-height", "0");
            important(body, "background", "#fff");
            important(body, "color", "#111");

            const raw = String(sticker.plate || "");
            const split = raw.split("|");
            const digitsText = (split[0] || "").trim();
            const lettersText = (split[1] || "").trim();

            const digits = document.createElement("div");
            digits.className = "plate-egypt-digits";
            digits.textContent = digitsText || "٥٨٧٥";
            important(digits, "display", "flex");
            important(digits, "flex", "1 1 50%");
            important(digits, "min-width", "0");
            important(digits, "align-items", "center");
            important(digits, "justify-content", "center");
            important(digits, "font-family", '"Noto Naskh Arabic", "Arial", sans-serif');
            important(digits, "font-size", "15px");
            important(digits, "font-weight", "700");
            important(digits, "line-height", "1");
            important(digits, "white-space", "nowrap");

            const separator = document.createElement("span");
            important(separator, "flex", "0 0 1px");
            important(separator, "width", "1px");
            important(separator, "background", "#222");

            const letters = document.createElement("div");
            letters.className = "plate-egypt-letters";
            letters.textContent = lettersText || "ص د ن";
            letters.setAttribute("dir", "rtl");
            important(letters, "display", "flex");
            important(letters, "flex", "1 1 50%");
            important(letters, "min-width", "0");
            important(letters, "align-items", "center");
            important(letters, "justify-content", "center");
            important(letters, "font-family", '"Noto Naskh Arabic", "Arial", sans-serif');
            important(letters, "font-size", "14px");
            important(letters, "font-weight", "700");
            important(letters, "line-height", "1");
            important(letters, "white-space", "nowrap");

            body.append(digits, separator, letters);
            egyptPlate.append(top, body);
            return egyptPlate;
        }

        const plate = document.createElement("div");
        plate.className = "plate plate-" + countryCode.toLowerCase();
        setImportant(plate, "display", "flex");
        setImportant(plate, "flex-direction", "row");
        setImportant(plate, "align-items", "stretch");
        setImportant(plate, "min-width", "0");
        setImportant(plate, "overflow", "hidden");

        const country = document.createElement("div");
        country.className = "plate-country";

        const sign = settings.signMode === "iso"
            ? countryCode
            : (COUNTRY_SIGNS[countryCode] || countryCode);
        const hasCountryPanel = applySharedCountryPanel(plate, country, countryCode, sign);

        const number = document.createElement("div");
        number.className = "plate-number";
        setImportant(number, "flex", "1 1 0%");
        setImportant(number, "min-width", "0");
        setImportant(number, "width", "0");
        setImportant(number, "white-space", "nowrap");
        setImportant(number, "overflow", "visible");
        setImportant(number, "padding-left", "2px");
        setImportant(number, "padding-right", "2px");

        const layout = config && config.layout;
        if (layout && layout.kind === "swiss") {
            // Szwajcarski format: kod kantonu, kropka środkowa, numer.
            // Reguła działa wyłącznie dla CH; pozostałe kraje pozostają bez zmian.
            const swissMatch = plateText.trim().match(/^([A-Z]{2})\s*[·.]?\s*(\d{1,6})$/i);
            if (swissMatch) {
                const canton = document.createElement("span");
                canton.className = "plate-swiss-canton";
                canton.textContent = swissMatch[1].toUpperCase();
                const separator = document.createElement("span");
                separator.className = "plate-swiss-separator";
                separator.textContent = "·";
                const serial = document.createElement("span");
                serial.className = "plate-swiss-serial";
                serial.textContent = swissMatch[2];
                number.append(canton, separator, serial);
            } else {
                number.textContent = plateText || "—";
            }
        } else if (layout && layout.kind === "kazakhstan") {
            const match = plateText.match(/^(\d{3})\s*([A-Z]{2})\s*(\d{2})$/i);
            if (match) {
                const digits = document.createElement("span");
                digits.className = "plate-kz-digits";
                digits.textContent = match[1];
                const letters = document.createElement("span");
                letters.className = "plate-kz-letters";
                letters.textContent = match[2].toUpperCase();
                if (config && config.number && config.number.lettersOffsetY) {
                    setImportant(letters, "position", "relative");
                    setImportant(letters, "top", config.number.lettersOffsetY + "px");
                }
                const region = document.createElement("span");
                region.className = "plate-kz-region";
                region.textContent = match[3];
                number.append(digits, letters, region);
            } else {
                number.textContent = plateText || "—";
            }
        } else if (layout && layout.kind === "region-prefix") {
            const digits = Number(layout.prefixDigits) || 2;
            const match = plateText.match(new RegExp("^(\\d{" + digits + "})(\\s*)(.+)$"));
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

        if (hasCountryPanel) plate.appendChild(country);
        plate.appendChild(number);

        if (layout && layout.rightPanel) {
            const rightConfig = layout.rightPanel;
            const rightContent = rightConfig.field ? sticker[rightConfig.field] : rightConfig.content;
            if (rightConfig.always || (rightContent !== undefined && rightContent !== null && String(rightContent) !== "")) {
                const rightPanel = document.createElement("div");
                rightPanel.className = rightConfig.className || "plate-right-panel";
                setImportant(rightPanel, "order", "2");
                if (rightContent !== undefined && rightContent !== null) {
                    rightPanel.textContent = String(rightContent);
                }
                rightPanel.setAttribute("aria-hidden", rightConfig.ariaHidden ? "true" : "false");
                const mobile = global.matchMedia && global.matchMedia("(max-width: 520px)").matches;
                const panelWidth = mobile && rightConfig.mobileWidth ? rightConfig.mobileWidth : rightConfig.width;
                if (panelWidth) {
                    setImportant(rightPanel, "flex", "0 0 " + panelWidth + "px");
                    setImportant(rightPanel, "width", panelWidth + "px");
                    setImportant(rightPanel, "min-width", panelWidth + "px");
                    setImportant(rightPanel, "max-width", panelWidth + "px");
                }
                setImportant(rightPanel, "background", rightConfig.background);
                setImportant(rightPanel, "color", rightConfig.color);
                setImportant(rightPanel, "border-left", rightConfig.borderLeft);
                setImportant(rightPanel, "font-family", rightConfig.fontFamily);
                setImportant(rightPanel, "font-size", (mobile && rightConfig.mobileFontSize ? rightConfig.mobileFontSize : rightConfig.fontSize) + "px");
                setImportant(rightPanel, "font-weight", rightConfig.fontWeight);
                setImportant(rightPanel, "text-align", rightConfig.textAlign || "center");
                setImportant(rightPanel, "display", "flex");
                setImportant(rightPanel, "align-items", "center");
                setImportant(rightPanel, "justify-content", "center");
                setImportant(rightPanel, "box-sizing", "border-box");
                plate.appendChild(rightPanel);
            }
        }

        if (plateText.length > 8) {
            setImportant(number, "letter-spacing", "0.1px");
            setImportant(number, "padding-left", "2px");
            setImportant(number, "padding-right", "2px");
        }

        if (hasCountryPanel) {
            applyCountryConfig(plate, country, number, countryCode, config);
        } else {
            applyCountryConfig(plate, country, number, countryCode, config);
        }

        return plate;
    }

    global.createRegistrationPlate = createRegistrationPlate;
})(window);
