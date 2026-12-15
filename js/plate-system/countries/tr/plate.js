/* TURCJA — wspolny niebieski panel UE, indywidualna typografia numeru. */
window.PlateSystem.register("TR", {
    status: "updated",
    /* Panel skopiowany wizualnie ze wspolnego wariantu SE: identyczne wymiary,
       gwiazdki, odstep i kod; renderer automatycznie wpisuje tutaj TR. */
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
