/* MALTA — zaakceptowany FE-Schrift i flaga narodowa. */
window.PlateSystem.register("MT", {
    status: "approved",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 22,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/mt.png", width: 13, height: 8 },
        variant: "national",
        background: "linear-gradient(180deg,#193b70 0%,#12305c 48%,#0d2549 100%)",
        color: "#fff"
    },
    number: {
        fontFamily: '"FE-Schrift", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.45px",
        color: "#101010"
    }
});
