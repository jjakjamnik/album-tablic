/* =========================================================
   PLAN X — POLSKA
   Renderer standardowej, współczesnej tablicy samochodowej.
   Wersja prototypowa: SVG w skali proporcjonalnej 520 × 114.
   Nie obsługuje tablic specjalnych ani dwurzędowych.
   ========================================================= */

(function () {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const VIEW_W = 520;
    const VIEW_H = 114;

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
                (cx + Math.cos(angle) * radius).toFixed(2) + "," +
                (cy + Math.sin(angle) * radius).toFixed(2)
            );
        }
        svgElement("polygon", {
            points: points.join(" "),
            fill: "#F6D64A"
        }, parent);
    }

    function addText(parent, text, x, y, attrs) {
        const node = svgElement("text", Object.assign({
            x: x,
            y: y,
            fill: "#111111",
            "font-family": "DIN1451, 'Arial Narrow', Arial, sans-serif",
            "font-size": 65,
            "font-weight": 700,
            "text-anchor": "middle",
            "dominant-baseline": "central"
        }, attrs || {}), parent);
        node.textContent = text;
        return node;
    }

    function renderPolishStandardPlate(value) {
        const raw = String(value || "").trim();
        const clean = cleanPlateNumber(raw);
        const svg = svgElement("svg", {
            viewBox: "0 0 " + VIEW_W + " " + VIEW_H,
            role: "img",
            "aria-label": "Polska tablica rejestracyjna " + raw,
            preserveAspectRatio: "xMidYMid meet",
            class: "plate-pl-svg-art"
        });

        // Aluminiowa płyta, białe pole odblaskowe i delikatna krawędź.
        svgElement("rect", {
            x: 1.5, y: 1.5, width: 517, height: 111,
            rx: 5, ry: 5, fill: "#F8F8F5",
            stroke: "#171717", "stroke-width": 3
        }, svg);
        svgElement("rect", {
            x: 5, y: 5, width: 510, height: 104,
            rx: 2.5, ry: 2.5, fill: "none",
            stroke: "#B7B7B2", "stroke-width": 0.8
        }, svg);

        // Euroband PL — 12 gwiazd UE oraz biały znak PL.
        svgElement("rect", {
            x: 5, y: 5, width: 43, height: 104,
            fill: "#063A78"
        }, svg);

        const starGroup = svgElement("g", {}, svg);
        for (let i = 0; i < 12; i++) {
            const angle = -Math.PI / 2 + i * (Math.PI * 2 / 12);
            addStar(
                starGroup,
                26.5 + Math.cos(angle) * 11.2,
                37 + Math.sin(angle) * 11.2,
                2.45,
                1.05
            );
        }
        addText(svg, "PL", 26.5, 82, {
            fill: "#FFFFFF",
            "font-family": "Arial, sans-serif",
            "font-size": 20,
            "font-weight": 700,
            "letter-spacing": 0.5
        });

        // Numer rozdzielamy na wyróżnik rejestracyjny i wyróżnik pojazdu.
        // Miejsce legalizacyjne jest pokazane pomiędzy grupami.
        const prefix = getPolishRegistrationPrefix(clean);
        const suffix = prefix ? clean.slice(prefix.length) : clean;
        const hasSplit = Boolean(prefix && suffix);
        const leftX = hasSplit ? 151 : 265;
        const rightX = hasSplit ? 367 : 0;
        const fontSize = clean.length > 8 ? 53 : clean.length > 7 ? 58 : 64;

        if (hasSplit) {
            addText(svg, prefix, leftX, 58, {
                "font-size": fontSize,
                "letter-spacing": 1.2
            });

            // Pole pod znak legalizacyjny (wzór i położenie do dalszego
            // dopracowania na podstawie rysunków technicznych załącznika 12).
            svgElement("rect", {
                x: 250, y: 42, width: 18, height: 30,
                rx: 2, ry: 2, fill: "#F1F1ED",
                stroke: "#777777", "stroke-width": 0.8
            }, svg);
            svgElement("rect", {
                x: 253, y: 45, width: 12, height: 24,
                rx: 1, ry: 1, fill: "none",
                stroke: "#C5C5C0", "stroke-width": 0.6
            }, svg);

            addText(svg, suffix, rightX, 58, {
                "font-size": fontSize,
                "letter-spacing": 1.2
            });
        } else {
            addText(svg, clean || raw, leftX, 58, {
                "font-size": fontSize,
                "letter-spacing": 1.1
            });
        }

        return svg;
    }

    window.renderPolishStandardPlate = renderPolishStandardPlate;
})();
