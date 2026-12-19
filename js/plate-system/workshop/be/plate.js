/* BE — draft: czerwone znaki, wyraźniejsza grubość liter według wzornika. */
window.PlateSystem.register("BE", {
    status: "draft",
    plateBackground: "#ffffff",
    frame: { border: "2px solid #a90f2b", radius: "2px" },
    panel: {
        mark: "eu",
        background: "#06408f",
        codeColor: "#ffffff",
        codeFontSize: 8,
        width: 25,
        mobileWidth: 22
    },
    number: {
        fontFamily: '"DIN1451", Arial, sans-serif',
        fontSize: 19,
        mobileFontSize: 18,
        minFontSize: 8,
        fontWeight: 600,
        letterSpacing: "0.15px",
        color: "#9b111e",
        horizontalPadding: 2
    }
});
