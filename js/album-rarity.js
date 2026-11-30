/* =========================================================
   ALBUM TABLIC — REGUŁY RZADKOŚCI
   Stałe i reguły gwiazdek dla krajów.
   ========================================================= */

/* =========================================================
   STAŁA RZADKOŚĆ KRAJÓW
   ========================================================= */

const FIXED_COUNTRY_STARS = {

    // 1 GWIAZDKA
    "SE": 1,
    "DK": 1,

    // 2 GWIAZDKI
    "BE": 2,
    "NL": 2,
    "LV": 2,
    "LT": 2,

    // 3 GWIAZDKI
    "FI": 3,
    "ES": 3,
    "EE": 3,
    "LU": 3,
    "HU": 3,
    "IT": 3,

    // 4 GWIAZDKI
    "PT": 4,
    "BA": 4,
    "MT": 4,

    // 5 GWIAZDEK
    "AL": 5,
    "MD": 5,
    "IS": 5,
    "AD": 5,
    "AM": 5,
    "CY": 5,
    "GE": 5,
    "LI": 5,
    "MC": 5,
    "SM": 5

};

/* =========================================================
   FALLBACK RZADKOŚCI
   ========================================================= */

const FALLBACK_COUNTRY_STARS = {

    "SK": 2

};



/* =========================================================
   STAŁA RZADKOŚĆ KRAJU
   ========================================================= */

function getFixedCountryStars(
    country
) {

    if (
        Object.prototype.hasOwnProperty.call(
            FIXED_COUNTRY_STARS,
            country
        )
    ) {

        return FIXED_COUNTRY_STARS[
            country
        ];

    }


    return null;

}


/* =========================================================
   FALLBACK RZADKOŚCI
   ========================================================= */

function getFallbackCountryStars(
    country
) {

    if (
        Object.prototype.hasOwnProperty.call(
            FALLBACK_COUNTRY_STARS,
            country
        )
    ) {

        return FALLBACK_COUNTRY_STARS[
            country
        ];

    }


    return null;

}
