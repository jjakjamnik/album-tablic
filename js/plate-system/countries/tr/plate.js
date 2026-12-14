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
        fontFamily: '"DIN1451", "Arial Narrow", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 18,
        minFontSize: 8,
        fontWeight: 700,
        letterSpacing: "0.25px",
        color: "#101010",
        paddingLeft: 4,
        paddingRight: 3
    }
});
