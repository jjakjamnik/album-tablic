/* =========================================================
   ALBUM TABLIC — WSPÓLNY RENDERER TABLIC REJESTRACYJNYCH
   Struktura: panel lewy | białe pole numeru | panel prawy.
   Wygląd zatwierdzonych krajów pochodzi z PlateSystem/countries.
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

    const EU_COUNTRIES = new Set([
        "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI",
        "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
        "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"
    ]);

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
        const panel = config && config.panel;
        const numberStyle = config && config.number;
        if (!config) return;

        plate.classList.add("plate-config-managed");

        if (panel) {
            const globalDefaults = global.PlateSystem && global.PlateSystem.defaults;
            const globalZones = globalDefaults && globalDefaults.zones;
            const globalPanel = globalDefaults && globalDefaults.panel;
            const marks = panel.marks || (panel.mark ? [panel.mark] : []);
            const mobileMark = global.matchMedia && global.matchMedia("(max-width: 520px)").matches;
            marks.slice().reverse().forEach(function (markConfig) {
                const mark = global.document.createElement("span");
                mark.className = "plate-country-mark";
                if (markConfig.kind === "eu") mark.classList.add("plate-country-mark--eu");
                if (markConfig.src) setImportant(mark, "background-image", 'url("' + markConfig.src + '")');
                const markWidth = mobileMark && markConfig.mobileWidth ? markConfig.mobileWidth : (markConfig.width || 13);
                const markHeight = mobileMark && markConfig.mobileHeight ? markConfig.mobileHeight : (markConfig.height || 9);
                setImportant(mark, "width", markWidth + "px");
                setImportant(mark, "height", markHeight + "px");
                setImportant(mark, "flex", "0 0 " + markHeight + "px");
                country.insertBefore(mark, country.firstChild);
            });
            const isRight = panel.side === "right";
            const desktopWidth = panel.width || (globalZones && globalZones.leftPanelWidth) || 25;
            const mobileWidth = panel.mobileWidth || (globalZones && globalZones.mobileLeftPanelWidth) || desktopWidth;
            const width = global.matchMedia && global.matchMedia("(max-width: 520px)").matches
                ? mobileWidth : desktopWidth;

            country.classList.toggle("plate-panel-right", isRight);
            if (panel.variant === "eu") country.classList.add("plate-eu-strip");

            setImportant(country, "order", isRight ? "2" : "0");
            setImportant(country, "gap", "5px");
            if (panel.codeFontSize) {
                const codeElement = country.querySelector(".plate-country-code");
                if (codeElement) setImportant(codeElement, "font-size", panel.codeFontSize + "px");
            }
            setImportant(country, "flex", "0 0 " + width + "px");
            setImportant(country, "width", width + "px");
            setImportant(country, "min-width", width + "px");
            setImportant(country, "max-width", width + "px");
            setImportant(country, "background", panel.background || (globalPanel && globalPanel.background));
            setImportant(country, "color", panel.color || (globalPanel && globalPanel.color) || "#fff");
            setImportant(country, "border-right", isRight ? "0" : (panel.border || (globalPanel && globalPanel.borderRight) || "1px solid rgba(0,0,0,.32)"));
            setImportant(country, "border-left", isRight ? (panel.border || (globalPanel && globalPanel.borderRight) || "1px solid rgba(0,0,0,.32)") : "0");

            if (numberStyle) setImportant(number, "order", isRight ? "1" : "1");

            plate.dataset.platePanelSide = panel.side || "left";
            plate.dataset.platePanelWidth = String(desktopWidth);
            plate.dataset.platePanelMobileWidth = String(mobileWidth);
        }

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
        global.document.querySelectorAll(".plate[data-plate-panel-width]").forEach(function (plate) {
            const panel = plate.querySelector(".plate-country");
            const number = plate.querySelector(".plate-number");
            if (!panel || !number) return;
            const width = Number(mobile ? plate.dataset.platePanelMobileWidth : plate.dataset.platePanelWidth);
            if (!width) return;
            setImportant(panel, "flex", "0 0 " + width + "px");
            setImportant(panel, "width", width + "px");
            setImportant(panel, "min-width", width + "px");
            setImportant(panel, "max-width", width + "px");
            const code = (plate.className.match(/\bplate-([a-z]{2})\b/) || [])[1] || "";
            const config = global.PlateSystem ? global.PlateSystem.get(code) : null;
            if (!config && number.style && number.style.removeProperty) {
                number.style.removeProperty("font-size");
                const stylesheetFontSize = parseFloat(global.getComputedStyle(number).fontSize);
                if (stylesheetFontSize) number.dataset.plateBaseFontSize = String(stylesheetFontSize);
            }
            const mark = panel.querySelector(".plate-country-mark");
            if (mark && config && config.panel && config.panel.mark) {
                const markConfig = config.panel.mark;
                setImportant(mark, "width", (mobile && markConfig.mobileWidth ? markConfig.mobileWidth : (markConfig.width || 13)) + "px");
                setImportant(mark, "height", (mobile && markConfig.mobileHeight ? markConfig.mobileHeight : (markConfig.height || 9)) + "px");
            }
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

        if (settings.signMode !== "iso" && EU_COUNTRIES.has(countryCode)) {
            country.classList.add("plate-eu-strip");
        }

        if (config) {
            const codeLabel = document.createElement("span");
            codeLabel.className = "plate-country-code";
            codeLabel.textContent = sign;
            country.appendChild(codeLabel);
        } else {
            country.textContent = sign;
        }
        if (sign.length >= 3) country.classList.add("plate-country-sign-long");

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
        if (layout && layout.kind === "region-prefix") {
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

        plate.appendChild(country);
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

        applyCountryConfig(plate, country, number, countryCode, config);
        if (!config) scheduleNumberFit(plate, number, null);

        return plate;
    }

    global.createRegistrationPlate = createRegistrationPlate;
})(window);
