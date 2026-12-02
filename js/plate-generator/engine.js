/* Plate Generator — SVG renderer v0.1
 * Country appearance is supplied by isolated country templates.
 * This module does not read or write collection data.
 */
(function (global) {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const templates = new Map();

    function node(name, attrs, parent) {
        const element = document.createElementNS(SVG_NS, name);
        Object.entries(attrs || {}).forEach(([key, value]) => {
            if (value !== undefined && value !== null) element.setAttribute(key, String(value));
        });
        if (parent) parent.appendChild(element);
        return element;
    }

    function polygonPoints(cx, cy, outer, inner, rotation) {
        const points = [];
        for (let i = 0; i < 10; i++) {
            const angle = rotation - Math.PI / 2 + i * Math.PI / 5;
            const radius = i % 2 === 0 ? outer : inner;
            points.push((cx + Math.cos(angle) * radius).toFixed(2) + "," +
                (cy + Math.sin(angle) * radius).toFixed(2));
        }
        return points.join(" ");
    }

    function register(countryCode, template) {
        if (!countryCode || !template || !template.size) {
            throw new Error("Nieprawidłowy szablon tablicy.");
        }
        templates.set(String(countryCode).toUpperCase(), Object.freeze(template));
    }

    function render(sticker) {
        if (!sticker || !sticker.country) throw new Error("Brak kraju tablicy.");
        const code = String(sticker.country).toUpperCase();
        const template = templates.get(code);
        if (!template) return null;

        const width = template.size.width;
        const height = template.size.height;
        const svg = node("svg", {
            xmlns: SVG_NS,
            viewBox: "0 0 " + width + " " + height,
            role: "img",
            "aria-label": code + " " + String(sticker.plate || ""),
            class: "generated-plate generated-plate-" + code.toLowerCase(),
            preserveAspectRatio: "xMidYMid meet"
        });

        node("rect", {
            x: 0, y: 0, width, height,
            rx: template.cornerRadius || 3,
            fill: template.background || "#fff",
            stroke: template.borderColor || "#333",
            "stroke-width": template.borderWidth || 2
        }, svg);

        if (template.band) {
            const band = template.band;
            node("rect", {
                x: 1, y: 1, width: band.width, height: height - 2,
                fill: band.background
            }, svg);

            (band.stars || []).forEach(star => {
                node("polygon", {
                    points: polygonPoints(star.x, star.y, star.outerRadius, star.innerRadius,
                        star.rotation || 0),
                    fill: star.color || "#ffdf00"
                }, svg);
            });

            if (band.label) {
                const label = node("text", {
                    x: band.width / 2,
                    y: band.label.y,
                    "text-anchor": "middle",
                    "dominant-baseline": "middle",
                    fill: band.label.color || "#fff",
                    "font-family": band.label.fontFamily || "Arial, sans-serif",
                    "font-size": band.label.fontSize || 22,
                    "font-weight": band.label.fontWeight || 600
                }, svg);
                label.textContent = band.label.text;
            }
        }

        const text = String(sticker.plate || "").trim();
        const area = template.number;
        const number = node("text", {
            x: area.x + area.width / 2,
            y: area.y + area.height / 2,
            "text-anchor": "middle",
            "dominant-baseline": "central",
            fill: area.color || "#111",
            "font-family": area.fontFamily || "Arial, sans-serif",
            "font-size": area.fontSize || 64,
            "font-weight": area.fontWeight || 500,
            "letter-spacing": area.letterSpacing || 0,
            textLength: area.fitText === false ? undefined : area.width,
            lengthAdjust: area.fitText === false ? undefined : "spacingAndGlyphs"
        }, svg);
        number.textContent = text;

        if (template.department && sticker.department) {
            const dep = template.department;
            const department = node("text", {
                x: dep.x, y: dep.y,
                "text-anchor": dep.anchor || "middle",
                fill: dep.color || "#111",
                "font-family": dep.fontFamily || "Arial, sans-serif",
                "font-size": dep.fontSize || 18
            }, svg);
            department.textContent = String(sticker.department);
        }

        return svg;
    }

    global.PlateGenerator = Object.freeze({
        version: "0.1.0",
        register,
        render,
        hasTemplate: code => templates.has(String(code || "").toUpperCase()),
        getTemplate: code => templates.get(String(code || "").toUpperCase()) || null
    });
})(window);
