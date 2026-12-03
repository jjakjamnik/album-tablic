/* UKRAINA — zaakceptowany niebieski panel i krój Motor4F. */
window.PlateSystem.register("UA", {
    status: "approved",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 25,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/ua.png", width: 13, height: 8 },
        variant: "national",
        background: "linear-gradient(180deg,#0878bd 0%,#0065a8 50%,#00528f 100%)",
        color: "#fff",
        border: "1px solid rgba(0,0,0,.32)"
    },
    number: {
        fontFamily: '"Motor4F", "DIN1451", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.35px",
        color: "#101010"
    }
});
