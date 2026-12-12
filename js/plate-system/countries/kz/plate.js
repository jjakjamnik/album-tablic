/* KAZACHSTAN — indywidualny panel i segmentowany numer. */
window.PlateSystem.register("KZ", {
    status: "approved",
    panel: {
        mark: "flag",
        background: "linear-gradient(180deg,#ffffff 0%,#fafaf8 45%,#eeeeeb 100%)",
        color: "#000",
        codeColor: "#000",
        markWidth: 15,
        markHeight: 11,
        gap: 1,
        borderRight: "1px solid rgba(25,25,25,.45)"
    },
    layout: { kind: "kazakhstan" },
    number: {
        fontFamily: '"FE-Schrift", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 700,
        letterSpacing: "0.35px",
        lettersOffsetY: -6,
        color: "#101010"
    }
});
