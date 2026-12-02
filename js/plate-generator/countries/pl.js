/* POLAND — standard modern passenger-car plate template.
 * Measurements are normalized to a 520 × 110 SVG viewBox.
 * This is the first working template, not yet a certified reproduction
 * of the official Polish typeface/glyph outlines.
 */
(function (global) {
    "use strict";

    const cx = 30;
    const cy = 35;
    const ringRadius = 19;
    const stars = Array.from({ length: 12 }, (_, index) => {
        const angle = (index * Math.PI * 2) / 12;
        return {
            x: cx + Math.cos(angle) * ringRadius,
            y: cy + Math.sin(angle) * ringRadius,
            outerRadius: 5.2,
            innerRadius: 2.25,
            rotation: angle,
            color: "#ffdf00"
        };
    });

    global.PlateGenerator.register("PL", {
        size: { width: 520, height: 110 },
        background: "#fff",
        borderColor: "#252525",
        borderWidth: 2,
        cornerRadius: 3,
        band: {
            width: 59,
            background: "#003399",
            stars,
            label: {
                text: "PL",
                y: 88,
                color: "#fff",
                fontFamily: "Arial, sans-serif",
                fontSize: 24,
                fontWeight: 700
            }
        },
        number: {
            x: 70,
            y: 8,
            width: 438,
            height: 94,
            color: "#111",
            fontFamily: "Arial Narrow, Arial, sans-serif",
            fontSize: 68,
            fontWeight: 500,
            letterSpacing: -1,
            fitText: true
        }
    });
})(window);
