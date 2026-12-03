/* WŁOCHY — gwiazdy UE, flaga włoska i pełny kod I; zachowany prawy panel. */
window.PlateSystem.register("IT", {
    status: "legacy-layout",
    panel: {
            "side": "left",
            "width": 25,
            "mobileWidth": 22,
            "marks": [
                    {
                            "kind": "eu",
                            "width": 13,
                            "height": 13,
                            "mobileWidth": 10,
                            "mobileHeight": 10
                    },
                    {
                            "kind": "flag",
                            "src": "https://flagcdn.com/w20/it.png",
                            "width": 13,
                            "height": 8,
                            "mobileWidth": 11,
                            "mobileHeight": 6
                    }
            ],
            "variant": "eu",
            "background": "linear-gradient(180deg,#06408f 0%,#002b70 100%)",
            "color": "#fff",
            "border": "1px solid rgba(0,0,0,.32)"
    },
    number: {
            "fontFamily": "\"DIN1451\", Arial, sans-serif",
            "fontSize": 20,
            "minFontSize": 8,
            "fontWeight": 400,
            "letterSpacing": "0.4px",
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
