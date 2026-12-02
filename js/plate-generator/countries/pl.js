/* POLAND — standard modern passenger-car plate template.
 * Normalized viewBox follows the standard one-row plate proportion 520 × 110.
 * Character outlines are vector paths derived as a visual interpretation of
 * the official construction drawings; this is a collector-album rendering,
 * not a certified production plate.
 */
(function (global) {
    "use strict";
    const cx = 20;
    const cy = 35;
    const ringRadius = 13.5;
    const stars = Array.from({ length: 12 }, (_, index) => {
        const angle = (index * Math.PI * 2) / 12;
        return {
            x: cx + Math.cos(angle) * ringRadius,
            y: cy + Math.sin(angle) * ringRadius,
            outerRadius: 3.8,
            innerRadius: 1.65,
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
            width: 40,
            background: "#003399",
            stars,
            label: {
                text: "PL", y: 91, color: "#fff",
                fontFamily: "Arial, sans-serif", fontSize: 20, fontWeight: 700
            }
        },
        number: {
            x: 55, y: 12, width: 455, height: 86,
            color: "#101010", gap: 7
        }
    });
})(window);
