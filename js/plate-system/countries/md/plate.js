/* MOŁDAWIA — zaakceptowany szerszy panel flagi i FE-Schrift. */
window.PlateSystem.register("MD", {
    status: "approved",
    panel: {
        side: "left",
        width: 31,
        mobileWidth: 31,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/md.png", width: 18, height: 11 },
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
