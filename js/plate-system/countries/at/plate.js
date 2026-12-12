/* AT — indywidualna konfiguracja kraju; baza geometrii wspólna. */
window.PlateSystem.register("AT", {
    status: "base",
    plateBackground: "linear-gradient(to bottom, #c8102e 0 1px, transparent 1px 2px, #c8102e 2px 3px, transparent 3px calc(100% - 3px), #c8102e calc(100% - 3px) calc(100% - 2px), transparent calc(100% - 2px) calc(100% - 1px), #c8102e calc(100% - 1px) 100%), #ffffff",
    panel: {
        mark: "eu",
        codeColor: "#ffffff",
        background: "linear-gradient(to bottom, #c8102e 0 1px, #06408f 1px 2px, #c8102e 2px 3px, #06408f 3px calc(100% - 3px), #c8102e calc(100% - 3px) calc(100% - 2px), #06408f calc(100% - 2px) calc(100% - 1px), #c8102e calc(100% - 1px) 100%)"
    },
    number: {
        fontFamily: '"DIN1451", Arial, sans-serif',
        fontSize: 19,
        mobileFontSize: 19,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.1px",
        color: "#101010",
        horizontalPadding: 2
    }
});
