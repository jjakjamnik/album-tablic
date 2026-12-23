/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   distance.js
   SYSTEM ODLEGŁOŚCI DROGOWEJ
   Nominatim + OSRM
   ========================================================= */


/* =========================================================
   KONFIGURACJA
   ========================================================= */

const NOMINATIM_URL =
    "https://nominatim.openstreetmap.org/search";

const OSRM_URL =
    "https://router.project-osrm.org/route/v1/driving";

/* Nominatim: cache i limit maks. 1 zapytania na sekundę. */
const NOMINATIM_CACHE = new Map();
let lastNominatimRequestAt = 0;

async function waitForNominatimSlot() {
    const waitMs = Math.max(
        0,
        1100 - (Date.now() - lastNominatimRequestAt)
    );

    if (waitMs > 0) {
        await new Promise(resolve => setTimeout(resolve, waitMs));
    }

    lastNominatimRequestAt = Date.now();
}


/* =========================================================
   GEOKODOWANIE MIEJSCOWOŚCI
   =========================================================

   Zamienia nazwę miejscowości na:
   latitude
   longitude

   countryCode pomaga ograniczyć wyniki
   do odpowiedniego państwa.
   ========================================================= */

async function geocodeLocation(
    location,
    countryCode
) {

    if (!location) {
        return null;
    }


    let query =
        location.trim();

    /*
       Nazwy używane w albumie mogą być polskimi nazwami miast.
       Nominatim lepiej rozpoznaje oficjalną nazwę lokalną.
       Oryginalna nazwa pozostaje bez zmian na karcie.
    */
    const geocoderAliases = {
        CH: {
            "Solura": "Solothurn"
        }
    };

    const countryAliases =
        geocoderAliases[countryCode] || {};

    query =
        countryAliases[query] || query;


    /*
       Jeżeli znamy kraj, dopisujemy jego kod
       do zapytania.

       Dzięki temu np. "Berlin" nie powinien
       przypadkowo znaleźć Berlina w innym miejscu.
    */

    const countryMap = {

        PL: "Poland",
        DE: "Germany",
        AT: "Austria",
        BY: "Belarus",
        CZ: "Czech Republic",
        FR: "France",
        IE: "Ireland",
        RO: "Romania",
        SK: "Slovakia",
        CH: "Switzerland",
        TR: "Turkey",
        UA: "Ukraine",
        GB: "United Kingdom",
        UZ: "Uzbekistan",
        BG: "Bulgaria",
        HR: "Croatia",
        RS: "Serbia",
        SI: "Slovenia",
        ME: "Montenegro",
        MD: "Moldova",
        GR: "Greece",
        NO: "Norway"

    };


    if (
        countryCode &&
        countryMap[countryCode]
    ) {

        query +=
            ", " +
            countryMap[countryCode];

    }


    const cacheKey =
        String(countryCode || "") + ":" +
        query.toLocaleLowerCase();

    if (NOMINATIM_CACHE.has(cacheKey)) {
        return NOMINATIM_CACHE.get(cacheKey);
    }

    const countryFilter =
        countryCode && countryCode !== "XK"
            ? "&countrycodes=" + encodeURIComponent(countryCode.toLowerCase())
            : "";

    const url =
        NOMINATIM_URL +
        "?format=jsonv2" +
        "&limit=1" +
        countryFilter +
        "&q=" +
        encodeURIComponent(query);


    try {

        await waitForNominatimSlot();

        const response =
            await fetch(
                url,
                {
                    headers: {
                        "Accept": "application/json"
                    }
                }
            );


        if (!response.ok) {

            console.error(
                "Nominatim zwrócił błąd:",
                response.status
            );

            return null;

        }


        const results =
            await response.json();


        if (
            !Array.isArray(results) ||
            results.length === 0
        ) {

            return null;

        }


        const coordinates = {

            latitude:
                parseFloat(
                    results[0].lat
                ),

            longitude:
                parseFloat(
                    results[0].lon
                ),

            displayName:
                results[0].display_name || ""

        };

        NOMINATIM_CACHE.set(
            cacheKey,
            coordinates
        );

        return coordinates;

    } catch (error) {

        console.error(
            "Błąd geokodowania:",
            error
        );

        return null;

    }

}



/* =========================================================
   ODLEGŁOŚĆ DROGOWA OSRM
   =========================================================

   Zwraca odległość w kilometrach.

   OSRM podaje dystans w metrach.
   ========================================================= */

async function getRoadDistance(
    from,
    to
) {

    if (!from || !to) {
        return null;
    }


    const coordinates =
        from.longitude +
        "," +
        from.latitude +
        ";" +
        to.longitude +
        "," +
        to.latitude;


    const url =
        OSRM_URL +
        "/" +
        coordinates +
        "?overview=false";


    try {

        const response =
            await fetch(url);


        if (!response.ok) {

            console.error(
                "OSRM zwrócił błąd:",
                response.status
            );

            return null;

        }


        const data =
            await response.json();


        if (
            data.code !== "Ok" ||
            !data.routes ||
            data.routes.length === 0
        ) {

            return null;

        }


        /*
           OSRM → metry
           Album → kilometry
        */

        const meters =
            data.routes[0].distance;


        const kilometers =
            meters / 1000;


        return kilometers;

    } catch (error) {

        console.error(
            "Błąd OSRM:",
            error
        );

        return null;

    }

}



/* =========================================================
   GWIAZDKI NA PODSTAWIE KILOMETRÓW
   =========================================================

   0 - 500 km       → ★
   501 - 1000 km    → ★★
   1001 - 1500 km   → ★★★
   1501 - 2000 km   → ★★★★
   ponad 2000 km    → ★★★★★
   ========================================================= */

function getDistanceStars(
    kilometers
) {

    if (
        typeof kilometers !== "number" ||
        !Number.isFinite(kilometers)
    ) {

        return 0;

    }


    if (kilometers <= 500) {

        return 1;

    }


    if (kilometers <= 1000) {

        return 2;

    }


    if (kilometers <= 1500) {

        return 3;

    }


    if (kilometers <= 2000) {

        return 4;

    }


    return 5;

}



/* =========================================================
   FORMATOWANIE ODLEGŁOŚCI
   ========================================================= */

function formatDistance(
    kilometers
) {

    if (
        typeof kilometers !== "number" ||
        !Number.isFinite(kilometers)
    ) {

        return "—";

    }


    /*
       Zaokrąglamy do pełnego kilometra.
    */

    return (
        Math.round(kilometers) +
        " km"
    );

}



/* =========================================================
   FORMATOWANIE GWIAZDEK
   ========================================================= */

function formatDistanceStars(
    kilometers
) {

    const stars =
        getDistanceStars(
            kilometers
        );


    if (!stars) {

        return "—";

    }


    return "★".repeat(stars);

}



/* =========================================================
   GŁÓWNA FUNKCJA
   =========================================================

   Ta funkcja jest przeznaczona do użycia
   przez script.js.

   Przykład:

   const result =
       await calculateStickerDistance(
           "DE",
           "Hamburg",
           "Świnoujście"
       );

   Wynik:

   {
       kilometers: 420,
       stars: 1,
       distanceText: "420 km",
       starsText: "★"
   }

   ========================================================= */

async function calculateStickerDistance(
    countryCode,
    origin,
    foundLocation,
    foundCountryCode = null
) {

    if (
        !countryCode ||
        !origin ||
        !foundLocation
    ) {

        return null;

    }


    /* =====================================================
       POCHODZENIE TABLICY
       ===================================================== */

    const originCoordinates =
        await geocodeLocation(
            origin,
            countryCode
        );


    if (!originCoordinates) {

        console.warn(
            "Nie udało się znaleźć miejscowości pochodzenia:",
            origin
        );

        return null;

    }


    /* =====================================================
       MIEJSCE ZNALEZIENIA
       ===================================================== */

    // Emoji flagi są oznaczeniem wizualnym, nie częścią nazwy miasta.
    const normalizedFoundLocation =
        String(foundLocation)
            .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, "")
            .trim();

    // Kraj znalezienia ogranicza geokoder do właściwego państwa.
    const foundCoordinates =
        await geocodeLocation(
            normalizedFoundLocation,
            foundCountryCode
        );


    if (!foundCoordinates) {

        console.warn(
            "Nie udało się znaleźć miejsca znalezienia:",
            foundLocation
        );

        return null;

    }


    /* =====================================================
       OSRM
       ===================================================== */

    const kilometers =
        await getRoadDistance(
            originCoordinates,
            foundCoordinates
        );


    if (
        typeof kilometers !== "number"
    ) {

        return null;

    }


    /* =====================================================
       GWIAZDKI
       ===================================================== */

    const fixedStars =
        typeof getFixedCountryStars === "function"
            ? getFixedCountryStars(countryCode)
            : null;

    const stars =
        fixedStars !== null
            ? fixedStars
            : getDistanceStars(kilometers);


    return {

        kilometers:
            Math.round(
                kilometers
            ),

        stars:
            stars,

        distanceText:
            formatDistance(
                kilometers
            ),

        starsText:
            "★".repeat(stars)

    };

}



/* =========================================================
   GOTOWE
   ========================================================= */
