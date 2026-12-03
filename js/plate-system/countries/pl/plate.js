/* POLSKA — zaakceptowany wzór: gwiazdy UE i pełny kod PL. */
window.PlateSystem.register("PL", {
    status: "approved",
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
                            "src": "https://flagcdn.com/w20/pl.png",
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
            "fontFamily": "\"Arial Narrow\", \"Roboto Condensed\", Arial, sans-serif",
            "fontSize": 20,
            "mobileFontSize": 20,
            "minFontSize": 8,
            "fontWeight": 600,
            "letterSpacing": "0.65px",
            "color": "#101010",
            "offsetY": 1.5
    },
    plateBackground: "linear-gradient(180deg,#ffffff 0%,#fbfbfa 48%,#e9e9e7 100%)",
    frame: {
        border: "1px solid #777d82",
        radius: "3px",
        boxShadow: "0 2px 5px rgba(15,20,17,0.22), inset 0 1px 0 rgba(255,255,255,0.98)"
    }
});
