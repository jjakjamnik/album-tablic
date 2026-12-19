/* =========================================================
   ALBUM TABLIC — KATALOG KART HISTORYCZNYCH
   Dane krajów i domyślnych zakresów lat są pobierane z Supabase.
   ========================================================= */

let historicalCardCountries = [];

async function loadHistoricalCardCountries() {
    const { data, error } = await window.albumAuth.client
        .from("historical_card_countries")
        .select("country_code,country_name,start_year,end_year,watch_count")
        .order("country_name");

    const ownerOption = document.querySelector('#sticker-owner option[value="historic"]');

    if (error || !Array.isArray(data) || data.length === 0) {
        if (ownerOption) ownerOption.disabled = true;
        console.error("Nie udało się pobrać katalogu kart historycznych:", error);
        return;
    }

    historicalCardCountries = data;
    if (ownerOption) ownerOption.disabled = false;
}

function getHistoricalCardCountry(countryCode) {
    const code = String(countryCode || "").trim().toUpperCase();
    return historicalCardCountries.find(item => item.country_code === code) || null;
}

function formatHistoricalPeriod(startYear, endYear) {
    const start = Number(startYear);
    const end = Number(endYear);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1800 || end > 2100 || start > end) return "";
    return start + "–" + end;
}

function setHistoricalPeriodDefaults(countryCode, force = false) {
    const country = getHistoricalCardCountry(countryCode);
    const startInput = document.getElementById("sticker-historical-start");
    const endInput = document.getElementById("sticker-historical-end");
    if (!country || !startInput || !endInput) return;

    if (force || !startInput.value) startInput.value = String(country.start_year);
    if (force || !endInput.value) endInput.value = String(country.end_year);
}

function setHistoricalPeriodFromString(period) {
    const match = String(period || "").match(/(\d{4})\s*[–—-]\s*(\d{4})/);
    const startInput = document.getElementById("sticker-historical-start");
    const endInput = document.getElementById("sticker-historical-end");
    if (!match || !startInput || !endInput) return false;
    startInput.value = match[1];
    endInput.value = match[2];
    return true;
}

function updateHistoricalFieldsVisibility() {
    const ownerSelect = document.getElementById("sticker-owner");
    const fields = document.getElementById("historical-period-fields");
    const standardCountryField = document.getElementById("standard-country-field");
    const isHistorical = Boolean(ownerSelect && ownerSelect.value === "historic");

    if (fields) fields.hidden = !isHistorical;
    if (standardCountryField) standardCountryField.classList.toggle("is-historical-country", isHistorical);

    if (isHistorical) {
        const countrySelect = document.getElementById("sticker-country");
        setHistoricalPeriodDefaults(countrySelect ? countrySelect.value : "");
    }
}

function getHistoricalCardWatchCount(countryCode) {
    const country = getHistoricalCardCountry(countryCode);
    return country ? Number(country.watch_count) || 1 : 1;
}
