/* Plate System — central registry and shared layout defaults.
 * Each country's visual definition lives in its own country folder.
 */
(function (global) {
    "use strict";

    const configs = new Map();
    const defaults = Object.freeze({
        zones: Object.freeze({
            leftPanelWidth: 25,
            rightPanelWidth: 0,
            mobileLeftPanelWidth: 25,
            mobileRightPanelWidth: 25
        }),
        panel: Object.freeze({
            side: "left",
            width: 25,
            mobileWidth: 22,
            markWidth: 14,
            markHeight: 12,
            codeFontSize: 8,
            gap: 2,
            background: "linear-gradient(180deg,#06408f 0%,#003477 52%,#00285f 100%)",
            color: "#fff",
            borderRight: "1px solid rgba(0,0,0,.32)"
        }),
        number: Object.freeze({
            minFontSize: 8,
            maxFontSize: 20,
            horizontalPadding: 2,
            fit: "shrink-then-condense"
        })
    });

    function register(code, config) {
        const key = String(code || "").toUpperCase();
        if (!/^[A-Z]{2}$/.test(key) || !config || typeof config !== "object") {
            throw new Error("Nieprawidłowa konfiguracja tablicy: " + key);
        }
        if (configs.has(key)) {
            throw new Error("Konfiguracja tablicy została już zarejestrowana: " + key);
        }
        configs.set(key, Object.freeze(config));
    }

    function get(code) {
        return configs.get(String(code || "").toUpperCase()) || null;
    }

    global.PlateSystem = Object.freeze({
        version: "1.0.0",
        defaults,
        register,
        get,
        has: code => configs.has(String(code || "").toUpperCase()),
        list: () => Array.from(configs.keys())
    });
})(window);
