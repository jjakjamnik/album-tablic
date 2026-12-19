/* =========================================================
   ALBUM TABLIC — STATYSTYKI KOLEKCJI
   album-stats.js

   Renderowanie panelu statystyk na ostatniej stronie albumu.
   ========================================================= */

function renderStatsDashboard(container, stickers) {
    if (!container) return;

    const countryNames = {
        AL: "Albania", AD: "Andora", AM: "Armenia", AT: "Austria",
        AZ: "Azerbejdżan", BE: "Belgia", BY: "Białoruś", BA: "Bośnia i Hercegowina",
        BG: "Bułgaria", HR: "Chorwacja", ME: "Czarnogóra", CY: "Cypr",
        CZ: "Czechy", DK: "Dania", EE: "Estonia", FI: "Finlandia",
        FR: "Francja", GR: "Grecja", GE: "Gruzja", ES: "Hiszpania",
        NL: "Holandia", IE: "Irlandia", IS: "Islandia", KZ: "Kazachstan",
        XK: "Kosowo", LI: "Liechtenstein", LT: "Litwa", LU: "Luksemburg",
        LV: "Łotwa", MK: "Macedonia Północna", MT: "Malta", MD: "Mołdawia",
        MC: "Monako", DE: "Niemcy", NO: "Norwegia", PL: "Polska",
        PT: "Portugalia", RU: "Rosja", RO: "Rumunia", SM: "San Marino",
        RS: "Serbia", SK: "Słowacja", SI: "Słowenia", CH: "Szwajcaria",
        SE: "Szwecja", TR: "Turcja", UA: "Ukraina", VA: "Watykan",
        HU: "Węgry", GB: "Wielka Brytania", IT: "Włochy"
    };

    const visibleStickers = stickers.filter(item => item.owner !== "other");
    const standard = visibleStickers.filter(item =>
        item.owner !== "guest" && item.owner !== "special" && item.owner !== "historic"
    );
    const total = visibleStickers.length;
    const countries = new Set(standard.map(item => item.country).filter(Boolean));
    const counts = new Map();
    standard.forEach(item => {
        if (item.country) counts.set(item.country, (counts.get(item.country) || 0) + 1);
    });
    const leader = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0];
    const outsidePoland = visibleStickers.filter(item =>
        item.location_country && item.location_country !== "PL"
    ).length;
    const farthest = visibleStickers.reduce((best, item) => {
        const km = Number(item.kilometers);
        return Number.isFinite(km) && km > (best ? best.km : 0)
            ? { km, plate: (item.country || "") + " " + (item.plate || "") }
            : best;
    }, null);
    const vip = visibleStickers.filter(item => item.owner === "special").length;

    const stats = [
        { label: "WSZYSTKIE TABLICE", value: total, note: "egzemplarzy w albumie", icon: "▣" },
        { label: "KRAJE W KOLEKCJI", value: countries.size, note: "państw z tablicami", icon: "🌍" },
        { label: "NAJWIĘCEJ TABLIC", value: leader ? (countryNames[leader[0]] || leader[0]) : "—", note: leader ? leader[1] + " egzemplarzy" : "brak danych", icon: "🏆" },
        { label: "POZA POLSKĄ", value: outsidePoland, note: "tablic znalezionych za granicą", icon: "📍" },
        { label: "NAJDALSZE ZNALEZISKO", value: farthest ? Math.round(farthest.km).toLocaleString("pl-PL") + " km" : "—", note: farthest ? farthest.plate : "brak obliczonej trasy", icon: "🧭" },
        { label: "KOLEKCJA VIP", value: vip, note: "kart specjalnych", icon: "⭐" }
    ];

    container.classList.add("album-stats-grid");
    stats.forEach(stat => {
        const card = document.createElement("article");
        card.className = "album-stat-card";

        const icon = document.createElement("span");
        icon.className = "album-stat-icon";
        icon.textContent = stat.icon;

        const label = document.createElement("span");
        label.className = "album-stat-label";
        label.textContent = stat.label;

        const value = document.createElement("strong");
        value.className = "album-stat-value";
        value.textContent = String(stat.value);

        const note = document.createElement("small");
        note.className = "album-stat-note";
        note.textContent = stat.note;

        card.append(icon, label, value, note);
        container.appendChild(card);
    });
}
