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
        const chars = suffix.split("");
        const allDigits = chars.every(function (char) { return /[0-9]/.test(char); });
        const digitCount = chars.filter(function (char) { return /[0-9]/.test(char); }).length;

        // Wartości a, b, c i d z tabeli odmian rysunku 9.
        if (prefix.length === 3 && suffix.length === 5) {
            if (allDigits) return { a: 55, b: 8, c: 35, d: 10 };
            if (digitCount === 4) return { a: 55, b: 8, c: 35, d: 9 };
            if (digitCount === 3) return { a: 55, b: 8, c: 35, d: 8 };
        }

        if (prefix.length === 2 && suffix.length === 5) {
            if (allDigits) return { a: 68, b: 14, c: 42, d: 14 };
            if (digitCount === 4) return { a: 68, b: 14, c: 42, d: 13 };
            if (digitCount === 3) return { a: 68, b: 14, c: 42, d: 12 };
        }

        // Trzy litery wyróżnika województwa/powiatu z krótszym
        // wyróżnikiem pojazdu: bez wymyślania dodatkowych odstępów.
        if (prefix.length === 3 && suffix.length === 4) {
            return { a: 68, b: 12, c: 42, d: 13 };
        }

        return null;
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
        // Pas z zaokrąglonymi lewymi narożnikami i prostą krawędzią
        // po prawej; wypełnienie dochodzi do zewnętrznego obrzeża.
        svgElement("path", {
            d: "M10 0 H55 V114 H10 A10 10 0 0 1 0 104 V10 A10 10 0 0 1 10 0 Z",
            fill: "#063A78"
        }, svg);

        // Rozmieszczenie symbolu UE w polu 55 mm; gwiazdy tworzą
        // okrągły układ, a napis PL pozostaje pod symbolem.
        const stars = svgElement("g", {}, svg);
        const cx = 27.5;
        const cy = 29.5;
        const orbit = 10.2;
        for (let i = 0; i < 12; i++) {
            const angle = -Math.PI / 2 + i * (Math.PI * 2 / 12);
            addStar(
                stars,
                cx + Math.cos(angle) * orbit,
                cy + Math.sin(angle) * orbit,
                2.05,
                0.88
            );
        }

        // Znak PL ma 20 mm wysokości i białe wypełnienie.
        const country = svgElement("text", {
            x: 27.5,
            y: 87,
            fill: "#FFFFFF",
            "font-family": "Arial, sans-serif",
            "font-size": 27,
            "font-weight": 800,
            "text-anchor": "middle",
            "textLength": 29,
            "lengthAdjust": "spacingAndGlyphs",
            "aria-hidden": "true"
        }, svg);
        country.textContent = "PL";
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