/* TR — draft: równa wysokość prefiksu, liter i cyfr oraz czytelny odstęp grup. */
window.PlateSystem.register("TR", {
    status: "draft",
    panel: {
        mark: "eu",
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
    },
    layout: {
        kind: "region-prefix",
        prefixDigits: 2,
        separatorExtraSpaces: 0
    },
    number: {
        fontFamily: '"DIN1451", "FE-Schrift", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 18,
        minFontSize: 8,
        regionPrefixFontSize: 20,
        fontWeight: 500,
        letterSpacing: "0.1px",
        wordSpacing: "0.25em",
        color: "#101010",
        paddingLeft: 4,
        paddingRight: 3
    }
});
