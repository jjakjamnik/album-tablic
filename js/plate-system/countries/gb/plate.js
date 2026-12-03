/* WIELKA BRYTANIA — flaga i kod UK na wspólnym panelu. */
window.PlateSystem.register("GB", {
    status: "approved",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 25,
        mark: { kind: "flag", src: "https://flagcdn.com/w20/gb.png", width: 13, height: 9, mobileWidth: 13, mobileHeight: 9 },
        variant: "national",
        background: "linear-gradient(180deg,#06408f 0%,#003477 52%,#00285f 100%)",
        color: "#fff",
        border: "1px solid rgba(0,0,0,.32)"
    }
    },
    number: {
        fontFamily: "\"Arial Narrow\", \"DIN1451\", Arial, sans-serif",
        fontSize: 19,
        mobileFontSize: 18,
        fontWeight: 700,
        letterSpacing: ".35px",
        transform: "scaleX(.90)"
    }
});
