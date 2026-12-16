/* TURCJA — panel UE wzorowany na Szwecji, indywidualna typografia numeru. */
window.PlateSystem.register("TR", {
    status: "updated",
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
        separatorExtraSpaces: 1
    },
    number: {
        fontFamily: '"FE-Schrift", "DIN1451", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 18,
        regionPrefixFontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.1px",
        wordSpacing: "0.35em",
        transform: "scaleX(0.88)",
        color: "#101010",
        paddingLeft: 4,
        paddingRight: 3
    }
});
