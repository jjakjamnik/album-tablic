/* WŁOCHY — gwiazdy UE, flaga włoska i pełny kod I; zachowany prawy panel. */
window.PlateSystem.register("IT", {
    status: "legacy-layout",
    
    panel: {"mark":"eu"},
number: {
            "fontFamily": "\"Arial Narrow\", \"Roboto Condensed\", \"Liberation Sans Narrow\", Arial, sans-serif",
            "fontSize": 20,
            "minFontSize": 8,
            "fontWeight": 500,
            "letterSpacing": "-0.25px",
            "color": "#101010"
    },
    layout: {
            "rightPanel": {
                    "className": "plate-it-province-year",
                    "always": true,
                    "ariaHidden": true,
                    "width": 20,
                    "mobileWidth": 18,
                    "background": "linear-gradient(180deg,#06408f 0%,#003477 52%,#00285f 100%)",
                    "borderLeft": "1px solid rgba(0,0,0,.28)"
            }
    }
});
