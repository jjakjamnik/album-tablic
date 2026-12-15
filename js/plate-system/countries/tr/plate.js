/* TURCJA — klasyczna tablica: niebieski pas TR, bez gwiazd UE. */
window.PlateSystem.register("TR", {
    status: "updated",
    panel: {
        mark: "none",
        width: 23,
        mobileWidth: 21,
        background: "#06458f",
        color: "#ffffff",
        codeColor: "#ffffff",
        codeFontSize: 8,
        gap: 0
    },
    layout: {
        kind: "region-prefix",
        prefixDigits: 2
    },
    number: {
        fontFamily: '"Arial Narrow", "Roboto Condensed", "Liberation Sans Narrow", "DIN1451", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 18,
        minFontSize: 8,
        fontWeight: 700,
        letterSpacing: "-0.45px",
        transform: "scaleX(0.88)",
        color: "#101010",
        paddingLeft: 4,
        paddingRight: 3
    }
});
