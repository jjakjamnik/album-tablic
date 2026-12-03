/* UZBEKISTAN — zaakceptowany wzór z prawym panelem. */
window.PlateSystem.register("UZ", {
    status: "approved",
    panel: {
        side: "right",
        width: 25,
        mobileWidth: 22,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/uz.png", width: 13, height: 9 },
        variant: "national-light",
        background: "linear-gradient(180deg,#ffffff 0%,#fafaf8 45%,#eeeeeb 100%)",
        color: "#000",
        border: "1px solid rgba(25,25,25,.32)"
    },
    number: {
        fontFamily: '"CzechLicensePlate", "DIN1451", Arial, sans-serif',
        fontSize: 20,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.35px",
        color: "#101010",
        regionPrefixFontSize: 11
    }
});
