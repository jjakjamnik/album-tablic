/* =========================================================
   ALBUM TABLIC — ROZPOZNAWANIE POCHODZENIA
   Bazy kodów rejestracyjnych i reguły rozpoznawania miast.
   Ładowany po skryptach danych krajowych i przed script.js.
   ========================================================= */

   ROZPOZNAWANIE POCHODZENIA TABLICY
   ========================================================= */

function findCity(
    country,
    plate,
    frenchDepartment = ""
) {

    if (
        !country ||
        !plate
    ) {

        return null;

    }


    const cleanPlate =
        plate
            .toUpperCase()
            .replace(
                /[\s-]/g,
                ""
            );


    if (!cleanPlate) {
        return null;
    }

    if (country === "UZ") {
        return findUzbekistanCity(cleanPlate);
    }

    // Norweska seria KH pochodzi ze stacji rejestracji w Drammen.
    if (country === "NO" && cleanPlate.startsWith("KH")) {
        return "Drammen";
    }


    const databases = {

        "PL":
            typeof POLSKA_KODY !== "undefined"
                ? POLSKA_KODY
                : null,

        "DE":
            typeof NIEMCY_KODY !== "undefined"
                ? NIEMCY_KODY
                : null,

        "RO":
            typeof RUMUNIA_KODY !== "undefined"
                ? RUMUNIA_KODY
                : null,

        "UA":
            typeof UKRAINA_KODY !== "undefined"
                ? UKRAINA_KODY
                : null,

        "CZ":
            typeof CZECHY_KODY !== "undefined"
                ? CZECHY_KODY
                : null,

        "DK":
            typeof DANIA_KODY !== "undefined"
                ? DANIA_KODY
                : null,

        "SE":
            typeof SZWECJA_KODY !== "undefined"
                ? SZWECJA_KODY
                : null,

        "NL":
            typeof HOLANDIA_KODY !== "undefined"
                ? HOLANDIA_KODY
                : null,

        "FR":
            typeof FRANCJA_KODY !== "undefined"
                ? FRANCJA_KODY
                : null,

        "PT":
            typeof PORTUGALIA_KODY !== "undefined"
                ? PORTUGALIA_KODY
                : null,

        "IT":
            typeof WLOCHY_KODY !== "undefined"
                ? WLOCHY_KODY
                : null,

        "ES":
            typeof HISZPANIA_KODY !== "undefined"
                ? HISZPANIA_KODY
                : null,

        "NO":
            typeof NORWEGIA_KODY !== "undefined"
                ? NORWEGIA_KODY
                : null,

        "FI":
            typeof FINLANDIA_KODY !== "undefined"
                ? FINLANDIA_KODY
                : null,

        "BE":
            typeof BELGIA_KODY !== "undefined"
                ? BELGIA_KODY
                : null,

        "AT":
            typeof AUSTRIA_KODY !== "undefined"
                ? AUSTRIA_KODY
                : null,

        "CH":
            typeof SZWAJCARIA_KODY !== "undefined"
                ? SZWAJCARIA_KODY
                : null,

        "HU":
            typeof WEGRY_KODY !== "undefined"
                ? WEGRY_KODY
                : null,

        "SK":
            typeof SLOWACJA_KODY !== "undefined"
                ? SLOWACJA_KODY
                : null,

        "SI":
            typeof SLOWENIA_KODY !== "undefined"
                ? SLOWENIA_KODY
                : null,

        "HR":
            typeof CHORWACJA_KODY !== "undefined"
                ? CHORWACJA_KODY
                : null,

        "XK":
            typeof KOSOWO_KODY !== "undefined"
                ? KOSOWO_KODY
                : null,

        "BG":
            typeof BULGARIA_KODY !== "undefined"
                ? BULGARIA_KODY
                : null,

        "GR":
            typeof GRECJA_KODY !== "undefined"
                ? GRECJA_KODY
                : null,

        "AL":
            typeof ALBANIA_KODY !== "undefined"
                ? ALBANIA_KODY
                : null,

        "EE":
            typeof ESTONIA_KODY !== "undefined"
                ? ESTONIA_KODY
                : null,

        "LV":
            typeof LOTWA_KODY !== "undefined"
                ? LOTWA_KODY
                : null,

        "LT":
            typeof LITWA_KODY !== "undefined"
                ? LITWA_KODY
                : null,

        "IS":
            typeof ISLANDIA_KODY !== "undefined"
                ? ISLANDIA_KODY
                : null,

        "IE":
            typeof IRLANDIA_KODY !== "undefined"
                ? IRLANDIA_KODY
                : null,

        "GB":
            typeof WIELKA_BRYTANIA_KODY !== "undefined"
                ? WIELKA_BRYTANIA_KODY
                : null,

        "BY":
            typeof BIALORUS_KODY !== "undefined"
                ? BIALORUS_KODY
                : null,

        "TR":
            typeof TURCJA_KODY !== "undefined"
                ? TURCJA_KODY
                : null,

        "BG":
            typeof BULGARIA_KODY !== "undefined"
                ? BULGARIA_KODY
                : null,

        "HR":
            typeof CHORWACJA_KODY !== "undefined"
                ? CHORWACJA_KODY
                : null,

        "RS":
            typeof SERBIA_KODY !== "undefined"
                ? SERBIA_KODY
                : null,

        "SI":
            typeof SLOWENIA_KODY !== "undefined"
                ? SLOWENIA_KODY
                : null,

        "ME":
            typeof CZARNOGORA_KODY !== "undefined"
                ? CZARNOGORA_KODY
                : null,

        "GR":
            typeof GRECJA_KODY !== "undefined"
                ? GRECJA_KODY
                : null,

    };


    const database =
        databases[country];


    if (!database) {
        return null;
    }


       /* =====================================================
       CZECHY — KOD REGIONU
       ===================================================== */

    if (country === "CZ") {

        if (/^\d[A-Z]/.test(cleanPlate)) {

            const regionCode =
                cleanPlate.charAt(1);

            return database[regionCode] || null;

        }

        return null;

    }


    /* =====================================================
       FRANCJA
       ===================================================== */

    if (
        country === "FR"
    ) {

        if (
            frenchDepartment
        ) {

            const departmentCode =
                frenchDepartment
                    .toUpperCase()
                    .replace(
                        /[\s-]/g,
                        ""
                    );


            if (
                database[departmentCode]
            ) {

                return database[
                    departmentCode
                ];

            }

        }


        const frenchCodes =
            Object.keys(database)
                .sort(
                    function (a, b) {

                        return (
                            b.length -
                            a.length
                        );

                    }
                );


        for (
            const code of frenchCodes
        ) {

            const cleanCode =
                code
                    .toUpperCase()
                    .replace(
                        /[\s-]/g,
                        ""
                    );


            if (
                cleanPlate.endsWith(
                    cleanCode
                )
            ) {

                return database[
                    code
                ];

            }

        }


        return null;

    }


    /* =====================================================
       IRLANDIA
       ===================================================== */

    if (
        country === "IE"
    ) {

        return findIrishCounty(
            cleanPlate,
            database
        );

    }


    /* =====================================================
       WIELKA BRYTANIA
       ===================================================== */

    if (
        country === "GB"
    ) {

        const gbCode =
            cleanPlate.substring(
                0,
                2
            );


        if (
            database[gbCode]
        ) {

            return database[
                gbCode
            ];

        }


        return null;

    }


    /* =====================================================
       BIAŁORUŚ
       ===================================================== */

    if (
        country === "BY"
    ) {

        const regionCode =
            cleanPlate.slice(-1);


        if (
            database[regionCode]
        ) {

            return database[
                regionCode
            ];

        }


        return null;

    }


    return findCodeInDatabase(
        cleanPlate,
        database
    );

}


/* =========================================================
   IRLANDIA — SZUKANIE HRABSTWA
   ========================================================= */

function findIrishCounty(
    cleanPlate,
    database
) {

    if (
        !cleanPlate ||
        !database
    ) {

        return null;

    }


    const match =
        cleanPlate.match(
            /^(\d{2,3})([A-Z]{1,2})/
        );


    if (!match) {
        return null;
    }


    const countyCode =
        match[2];


    if (
        database[countyCode]
    ) {

        return database[
            countyCode
        ];

    }


    return null;

}


/* =========================================================
   SZUKANIE KODU NA POCZĄTKU
   ========================================================= */

function findCodeInDatabase(
    cleanPlate,
    database
) {

    if (!database) {
        return null;
    }


    const codes =
        Object.keys(database)
            .sort(
                function (a, b) {

                    return (
                        b.length -
                        a.length
                    );

                }
            );


    for (
        const code of codes
    ) {

        const cleanCode =
            code
                .toUpperCase()
                .replace(
                    /[\s-]/g,
                    ""
                );


        if (
            cleanPlate.startsWith(
                cleanCode
            )
        ) {

            return database[
                code
            ];

        }

    }


    return null;

}


/* =========================================================
   GWIAZDKI Z KM
   ========================================================= */

function calculateStarsFromKilometers(
    kilometers
) {

    let stars =
        1;


    if (
        kilometers >= 500
    ) {

        stars =
            2;

    }


    if (
        kilometers >= 1000
    ) {

        stars =
            3;

    }


    if (
        kilometers >= 1500
    ) {

        stars =
            4;

    }


    if (
        kilometers >= 2000
    ) {

        stars =
            5;

    }


    return stars;

}


/* =========================================================
