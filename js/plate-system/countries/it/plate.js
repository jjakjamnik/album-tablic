/* WŁOCHY — przejściowa konfiguracja zaakceptowanego układu z prawym panelem.
   Wartości kroju i szczegóły wyglądu pozostają do dalszej oceny. */
window.PlateSystem.register("IT", {
    status: "legacy-layout",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 22,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/it.png", width: 13, height: 8 },
        variant: "eu"
    },
    number: {
        fontFamily: '"DIN1451", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.4px",
        color: "#101010"
    },
    layout: {
        rightPanel: {
            className: "plate-it-province-year",
            always: true,
            ariaHidden: true,
            width: 20,
            mobileWidth: 18,
            background: "linear-gradient(180deg,#06408f 0%,#003477 52%,#00285f 100%)",
            borderLeft: "1px solid rgba(0,0,0,.28)"
        }
    }
});
