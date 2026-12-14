/* DK — indywidualna konfiguracja Danii; odwzorowanie wzornika DK.webp. */
window.PlateSystem.register("DK", {
    status: "base",
    plateBackground: "#ffffff",
    frame: {
        border: "2px solid #c8102e",
        radius: "3px"
    },
    panel: {
        mark: "eu",
        background: "linear-gradient(180deg, #06408f 0%, #003477 100%)",
        codeColor: "#ffffff",
        codeFontSize: 8,
        width: 25,
        mobileWidth: 22
    },
    number: {
        fontFamily: '"Arial Narrow", "DIN1451", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 19,
        minFontSize: 8,
        fontWeight: 700,
        letterSpacing: "0.15px",
        color: "#111111",
        horizontalPadding: 2
    }
});
