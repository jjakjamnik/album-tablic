/* =========================================================
   PLAN X — POLSKA
   Renderer standardowej, współczesnej tablicy samochodowej.
   Geometria oparta na Dz.U. 2024 poz. 1709, zał. 12:
   rys. 1, 7, 8 i 9. Zakres: jednorzędowa tablica zwyczajna.
   Uwaga: obrysy znaków są na tym etapie typograficznym
   przybliżeniem; nie deklarujemy zgodności glifów 1:1.
   ========================================================= */

(function () {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const VIEW_W = 520;
    const VIEW_H = 114;
    const LETTER_W = 47;
    const DIGIT_W = 43;

    function svgElement(name, attrs, parent) {
        const node = document.createElementNS(SVG_NS, name);
        Object.keys(attrs || {}).forEach(function (key) {
            node.setAttribute(key, String(attrs[key]));
        });
        if (parent) parent.appendChild(node);
        return node;
    }

    function cleanPlateNumber(value) {
        return String(value || "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");
    }

    function getPolishRegistrationPrefix(clean) {
        if (typeof POLSKA_KODY === "undefined" || !clean) return "";
        return Object.keys(POLSKA_KODY)
            .map(function (code) { return code.toUpperCase(); })
            .sort(function (a, b) { return b.length - a.length; })
            .find(function (code) { return clean.startsWith(code); }) || "";
    }

    function addStar(parent, cx, cy, outerRadius, innerRadius) {
        const points = [];
        for (let i = 0; i < 10; i++) {
            const angle = -Math.PI / 2 + i * Math.PI / 5;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            points.push(
                (cx + Math.cos(angle) * radius).toFixed(3) + "," +
                (cy + Math.sin(angle) * radius).toFixed(3)
            );
        }
        svgElement("polygon", {
            points: points.join(" "),
            fill: "#F6D64A"
        }, parent);
    }

    function getPlateLayout(prefix, suffix) {
        const letter = "[ACEFGHJKLMNPRSTUVWXY]";
        const patterns = [];

        // Powiat z wyróżnikiem jednoliterowym: 5 dopuszczonych układów.
        if (prefix.length === 2) {
            patterns.push(
                { re: /^[1-9]\\d{4}$/, a: 68, b: 14, c: 42, d: 14 },
                { re: new RegExp("^[1-9]\\\\d{3}" + letter + "$"), a: 68, b: 14, c: 42, d: 13 },
                { re: new RegExp("^[1-9]\\\\d{2}" + letter + "{2}$"), a: 68, b: 14, c: 42, d: 12 },
                { re: new RegExp("^[1-9]" + letter + "\\\\d{2}[1-9]$"), a: 68, b: 14, c: 42, d: 13 },
                { re: new RegExp("^[1-9]" + letter + "{2}\\\\d[1-9]$"), a: 68, b: 14, c: 42, d: 12 }
            );
        }

        // Powiat z wyróżnikiem dwuliterowym: 9 dopuszczonych układów.
        if (prefix.length === 3) {
            patterns.push(
                { re: new RegExp("^" + letter + "\\\\d{2}[1-9]$"), a: 68, b: 12, c: 42, d: 13 },
                { re: new RegExp("^[1-9]\\\\d" + letter + "{2}$"), a: 68, b: 12, c: 42, d: 13 },
                { re: new RegExp("^[1-9]" + letter + "\\\\d[1-9]$"), a: 68, b: 12, c: 42, d: 13 },
                { re: new RegExp("^[1-9]\\\\d" + letter + "[1-9]$"), a: 68, b: 12, c: 40, d: 12 },
                { re: new RegExp("^[1-9]" + letter + "{2}[1-9]$"), a: 68, b: 12, c: 40, d: 12 },
                { re: new RegExp("^" + letter + "{2}\\\\d[1-9]$"), a: 68, b: 12, c: 40, d: 12 },
                { re: /^[1-9]\\d{4}$/, a: 55, b: 8, c: 35, d: 10 },
                { re: new RegExp("^[1-9]\\\\d{3}" + letter + "$"), a: 55, b: 8, c: 35, d: 9 },
                { re: new RegExp("^[1-9]\\\\d{2}" + letter + "{2}$"), a: 55, b: 8, c: 35, d: 8 }
            );
        }

        return patterns.find(function (pattern) {
            return pattern.re.test(suffix);
        }) || null;
    }

    function addRegistrationGlyph(parent, char, x, width) {
        const isDigit = /[0-9]/.test(char);
        const baseline = 96;
        const fontSize = 110;

        // Każdy znak ma własne pole o normatywnej szerokości.
        // textLength nie zmienia odstępów pomiędzy osobnymi znakami.
        const text = svgElement("text", {
            x: x,
            y: baseline,
            fill: "#111111",
            "font-family": "'Arial Narrow', 'Liberation Sans Narrow', 'Roboto Condensed', Arial, sans-serif",
            "font-size": fontSize,
            "font-weight": 700,
            "text-anchor": "start",
            "textLength": width,
            "lengthAdjust": "spacingAndGlyphs",
            "font-kerning": "none",
            "aria-hidden": "true"
        }, parent);
        text.textContent = char;

        // Zachowujemy jawne metadane wymiarowe do dalszego zastąpienia
        // fontu glifami wektorowymi z rysunku 7.
        text.setAttribute("data-glyph-width-mm", String(width));
        text.setAttribute("data-glyph-kind", isDigit ? "digit" : "letter");
    }

    function addEuroband(svg) {
        // Niebieskie pole ma 40 mm szerokości i dochodzi do
        // wewnętrznego obrzeża; zewnętrzny margines płyty pozostaje biały.
        svgElement("path", {
            d: "M10 7 H47 V107 H10 A3 3 0 0 1 7 104 V10 A3 3 0 0 1 10 7 Z",
            fill: "#063A78"
        }, svg);

        // Rozmieszczenie symbolu UE w niebieskim polu 40 mm; gwiazdy tworzą
        // okrągły układ, a napis PL pozostaje pod symbolem.
        const stars = svgElement("g", {}, svg);
        const cx = 27.5;
        const cy = 35;
        const orbit = 12.5;
        for (let i = 0; i < 12; i++) {
            const angle = -Math.PI / 2 + i * (Math.PI * 2 / 12);
            addStar(
                stars,
                cx + Math.cos(angle) * orbit,
                cy + Math.sin(angle) * orbit,
                2.5,
                1.05
            );
        }

        // Znak PL jako geometria wektorowa z rysunku 8:
        // wysokość 20 mm, szerokość całkowita 27 mm,
        // kreska 4 mm; bez zależności od fontu systemowego.
        const countryMark = svgElement("g", {
            fill: "#FFFFFF",
            "fill-rule": "evenodd",
            "aria-hidden": "true"
        }, svg);
        svgElement("path", {
            d: "M14 70 H23.5 C25.71 70 27.5 71.79 27.5 74 V77.25 C27.5 79.46 25.71 81.25 23.5 81.25 H18 V90 H14 Z M18 74 H23.5 V77.25 H18 Z"
        }, countryMark);
        svgElement("path", {
            d: "M29.75 70 H33.75 V86 H41 V90 H29.75 Z"
        }, countryMark);
    }

    function renderPolishStandardPlate(value) {
        const raw = String(value || "").trim();
        const clean = cleanPlateNumber(raw);

        const svg = svgElement("svg", {
            viewBox: "0 0 " + VIEW_W + " " + VIEW_H,
            role: "img",
            "aria-label": "Polska tablica rejestracyjna " + raw,
            preserveAspectRatio: "xMidYMid meet",
            class: "plate-pl-svg-art",
            "data-plate-format": "PL_STANDARD_SINGLE_ROW"
        });

        // Płyta 520 × 114 mm, narożniki R10.
        svgElement("rect", {
            x: 0.5, y: 0.5, width: 519, height: 113,
            rx: 10, ry: 10,
            fill: "#F8F8F5",
            stroke: "#171717",
            "stroke-width": 1
        }, svg);

        addEuroband(svg);

        // Odtworzenie zewnętrznej krawędzi nad niebieskim polem.
        svgElement("rect", {
            x: 0.5, y: 0.5, width: 519, height: 113,
            rx: 10, ry: 10,
            fill: "none",
            stroke: "#171717",
            "stroke-width": 1
        }, svg);

        // Obrzeże wewnętrzne w odległości 7 mm od krawędzi.
        // Po lewej stronie przykrywa je niebieskie pole UE, zgodnie
        // z wymogiem zachodzenia niebieskiego tła na obrzeże.
        svgElement("rect", {
            x: 7, y: 7, width: 506, height: 100,
            rx: 3, ry: 3,
            fill: "none",
            stroke: "#202020",
            "stroke-width": 1
        }, svg);

        const prefix = getPolishRegistrationPrefix(clean);
        const suffix = prefix ? clean.slice(prefix.length) : "";
        const layout = prefix && suffix ? getPlateLayout(prefix, suffix) : null;

        if (layout) {
            let x = layout.a;

            prefix.split("").forEach(function (char, index) {
                addRegistrationGlyph(svg, char, x, LETTER_W);
                x += LETTER_W;
                if (index < prefix.length - 1) x += layout.b;
            });

            const prefixEnd = x;
            const legalX = prefixEnd + (layout.c - 18) / 2;

            // Miejsce pod znak legalizacyjny: 18 × 30 mm,
            // dolna krawędź 42 mm od dolnej krawędzi tablicy.
            svgElement("rect", {
                x: legalX,
                y: 42,
                width: 18,
                height: 30,
                rx: 2,
                ry: 2,
                fill: "none",
                stroke: "#555555",
                "stroke-width": 0.25
            }, svg);

            x = prefixEnd + layout.c;
            suffix.split("").forEach(function (char, index) {
                const width = /[0-9]/.test(char) ? DIGIT_W : LETTER_W;
                addRegistrationGlyph(svg, char, x, width);
                x += width;
                if (index < suffix.length - 1) x += layout.d;
            });

            svg.setAttribute("data-prefix", prefix);
            svg.setAttribute("data-suffix", suffix);
            svg.setAttribute("data-layout-a", layout.a);
            svg.setAttribute("data-layout-b", layout.b);
            svg.setAttribute("data-layout-c", layout.c);
            svg.setAttribute("data-layout-d", layout.d);
        } else {
            // Bez pewnego wyróżnika lub znanego układu nie udajemy
            // precyzyjnego rozmieszczenia. Zachowujemy czytelny zapis.
            const fallback = svgElement("text", {
                x: 285,
                y: 78,
                fill: "#111111",
                "font-family": "'Arial Narrow', Arial, sans-serif",
                "font-size": 58,
                "font-weight": 700,
                "text-anchor": "middle",
                "textLength": Math.min(390, Math.max(100, clean.length * 38)),
                "lengthAdjust": "spacingAndGlyphs"
            }, svg);
            fallback.textContent = clean || raw;
            svg.setAttribute("data-plate-format", "PL_STANDARD_UNRESOLVED");
        }

        return svg;
    }

    window.renderPolishStandardPlate = renderPolishStandardPlate;
})();