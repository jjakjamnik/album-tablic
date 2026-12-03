/* POLSKA — zaakceptowany wzór: złote gwiazdy UE, biały kod PL. */
window.PlateSystem.register("PL", {
    status: "approved",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 22,
        mark: { kind: "eu", width: 16, height: 16 },
        variant: "eu",
        background: "linear-gradient(180deg,#06408f 0%,#002b70 100%)",
        color: "#fff"
    },
    number: {
        fontFamily: '"Arial Narrow", "Roboto Condensed", Arial, sans-serif',
        fontSize: 20,
        mobileFontSize: 20,
        minFontSize: 8,
        fontWeight: 600,
        letterSpacing: "0.65px",
        color: "#101010",
        offsetY: 1.5
    },
    frame: {
        border: "1px solid #777d82",
        radius: "3px"
    }
});
