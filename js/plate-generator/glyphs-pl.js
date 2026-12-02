/* Official Polish passenger-plate character family — vector centreline prototypes.
 * Geometry is normalized to 47 × 80 units. Stroke widths follow the 9–10 mm
 * colour-coverage dimensions in the Polish regulation. These are hand-built
 * vector interpretations of the official construction drawings, not scans.
 */
(function (global) {
    "use strict";
    const shared = {
        A: "M4 76 L23.5 4 L43 76 M11 53 H36",
        B: "M5 76 V4 H22 Q42 4 42 21 Q42 39 22 40 H5 M22 40 Q43 40 43 58 Q43 76 22 76 H5",
        C: "M42 13 Q32 4 22 4 Q4 4 4 40 Q4 76 22 76 Q32 76 42 67",
        D: "M5 76 V4 H21 Q43 4 43 40 Q43 76 21 76 H5",
        E: "M42 4 H5 V76 H42 M5 40 H35",
        F: "M5 76 V4 H42 M5 40 H35",
        G: "M42 14 Q32 4 22 4 Q4 4 4 40 Q4 76 22 76 Q42 76 42 56 V43 H25",
        H: "M5 4 V76 M42 4 V76 M5 40 H42",
        I: "M23.5 4 V76",
        J: "M42 4 V57 Q42 76 23 76 Q8 76 5 63",
        K: "M5 4 V76 M42 4 L8 40 L43 76",
        L: "M5 4 V76 H42",
        M: "M4 76 V4 L23.5 43 L43 4 V76",
        N: "M5 76 V4 L42 76 V4",
        O: "M23.5 4 Q4 4 4 40 Q4 76 23.5 76 Q43 76 43 40 Q43 4 23.5 4 Z",
        P: "M5 76 V4 H22 Q43 4 43 23 Q43 42 22 42 H5",
        R: "M5 76 V4 H22 Q43 4 43 23 Q43 42 22 42 H5 M23 42 L43 76",
        S: "M42 12 Q34 4 23 4 Q5 4 5 22 Q5 36 23 40 Q42 44 42 59 Q42 76 23 76 Q11 76 4 67",
        T: "M3 4 H44 M23.5 4 V76",
        U: "M5 4 V54 Q5 76 23.5 76 Q42 76 42 54 V4",
        V: "M4 4 L23.5 76 L43 4",
        W: "M3 4 L11 76 L23.5 43 L36 76 L44 4",
        X: "M5 4 L42 76 M42 4 L5 76",
        Y: "M4 4 L23.5 40 L43 4 M23.5 40 V76",
        Z: "M5 4 H42 L5 76 H42",
        "0": "M23.5 4 Q5 4 5 40 Q5 76 23.5 76 Q42 76 42 40 Q42 4 23.5 4 Z",
        "1": "M11 18 L23.5 4 V76",
        "2": "M5 19 Q8 4 24 4 Q42 4 42 21 Q42 31 32 42 L5 76 H43",
        "3": "M5 12 Q13 4 24 4 Q42 4 42 21 Q42 36 24 40 Q42 43 42 59 Q42 76 23 76 Q12 76 4 67",
        "4": "M32 76 V4 L5 50 H43",
        "5": "M42 4 H7 L5 37 Q13 31 24 32 Q43 33 43 54 Q43 76 23 76 Q12 76 4 67",
        "6": "M39 8 Q31 4 23 4 Q5 4 5 43 V55 Q5 76 24 76 Q43 76 43 55 Q43 36 24 36 Q11 36 5 47",
        "7": "M4 4 H43 L16 76",
        "8": "M23.5 4 Q6 4 6 22 Q6 40 23.5 40 Q42 40 42 22 Q42 4 23.5 4 Z M23.5 40 Q5 40 5 58 Q5 76 23.5 76 Q43 76 43 58 Q43 40 23.5 40 Z",
        "9": "M42 34 Q36 44 23 44 Q5 44 5 24 Q5 4 24 4 Q43 4 43 25 V40 Q43 65 26 76"
    };
    global.PlateGlyphs = Object.freeze(shared);
})(window);
