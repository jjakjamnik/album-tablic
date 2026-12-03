/* FRANCJA — gwiazdy UE, flaga francuska i pełny kod F. */
window.PlateSystem.register("FR", {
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
                            "mobileWidth": 12,
                            "mobileHeight": 12
                    },
                    {
                            "kind": "flag",
                            "src": "https://flagcdn.com/w20/fr.png",
                            "width": 13,
                            "height": 8,
                            "mobileWidth": 12,
                            "mobileHeight": 7
                    }
            ],
            "variant": "eu",
            "background": "linear-gradient(180deg,#06408f 0%,#002b70 100%)",
            "color": "#fff",
            "border": "1px solid rgba(0,0,0,.32)"
    },
    number: {
            "fontFamily": "Arial, \"Helvetica Neue\", sans-serif",
            "fontSize": 18,
            "mobileFontSize": 18,
            "minFontSize": 8,
            "fontWeight": 700,
            "letterSpacing": "0.2px",
            "color": "#101010",
            "paddingLeft": 3,
            "paddingRight": 3
    },
    layout: {
            "rightPanel": {
                    "className": "plate-department",
                    "field": "department",
                    "width": 25,
                    "mobileWidth": 22,
                    "background": "linear-gradient(180deg,#174b91 0%,#07316e 100%)",
                    "borderLeft": "1px solid rgba(0,0,0,.28)",
                    "color": "#fff",
                    "fontFamily": "Arial, sans-serif",
                    "fontSize": 11,
                    "mobileFontSize": 10,
                    "fontWeight": 700
            }
    }
});
