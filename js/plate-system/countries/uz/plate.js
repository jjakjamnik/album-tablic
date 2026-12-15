/* UZBEKISTAN — zaakceptowany panel po prawej, mniejszy prefiks regionu. */
window.PlateSystem.register("UZ", {
    status: "approved",
    
    panel: {"mark":"flag","side":"right","background":"linear-gradient(180deg,#ffffff 0%,#fafaf8 45%,#eeeeeb 100%)","color":"#000","codeColor":"#000","borderLeft":"1px solid rgba(25,25,25,.45)","borderRight":"0"},
layout: { kind: "region-prefix", prefixDigits: 2 },
    number: {
        fontFamily: '"FE-Schrift", Arial, sans-serif',
        fontSize: 18.52,
        minFontSize: 8,
        fontWeight: 400,
        letterSpacing: "0.45px",
        color: "#101010",
        regionPrefixFontSize: 10.19,
        regionPrefixLetterSpacing: "0.1px"
    }
});
