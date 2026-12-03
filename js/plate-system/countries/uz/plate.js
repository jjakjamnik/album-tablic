/* UZBEKISTAN — zaakceptowany panel po prawej, mniejszy prefiks regionu. */
window.PlateSystem.register("UZ", {
    status: "approved",
    panel: {
        side: "right",
        width: 25,
        mobileWidth: 25,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/uz.png", width: 13, height: 8 },
        variant: "national-light",
        background: "linear-gradient(180deg,#ffffff 0%,#fafaf8 45%,#eeeeeb 100%)",
        color: "#000",
        border: "1px solid rgba(25,25,25,.32)"
    },
    layout: { kind: "region-prefix", prefixDigits: 2 },
    number: {
        fontFamily: '"FE-Schrift", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.45px",
        color: "#101010",
        regionPrefixFontSize: 11,
        regionPrefixLetterSpacing: "0.1px"
    }
});
