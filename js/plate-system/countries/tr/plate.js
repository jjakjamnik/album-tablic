/* TURCJA — wspolny niebieski panel UE, indywidualna typografia numeru. */
window.PlateSystem.register("TR", {
    status: "updated",
    panel: {
        mark: "eu"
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
        minFontSize: 8,
        fontWeight: 700,
        letterSpacing: "-0.45px",
        wordSpacing: "0.35em",
        transform: "scaleX(0.88)",
        color: "#101010",
        paddingLeft: 4,
        paddingRight: 3
    }
});
