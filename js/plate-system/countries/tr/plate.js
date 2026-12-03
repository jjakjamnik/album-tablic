/* TURCJA — gwiazdy UE i kod TR w panelu. */
window.PlateSystem.register("TR", {
    status: "approved",
    panel: {
        side: "left",
        width: 25,
        mobileWidth: 25,
        marks: [
            { kind: "eu", width: 16, height: 16, mobileWidth: 15, mobileHeight: 15 }
        ],
        variant: "eu",
        background: "linear-gradient(180deg,#06408f 0%,#002b70 100%)",
        color: "#fff",
        border: "1px solid rgba(0,0,0,.32)"
    }
    },
    number: {
        fontFamily: "\"DIN1451\", Arial, sans-serif",
        fontSize: 20,
        fontWeight: 400,
        letterSpacing: ".3px",
        transform: "scaleX(.90)"
    }
});
