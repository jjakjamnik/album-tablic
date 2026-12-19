/* =========================================================
   ALBUM TABLIC — RENDEROWANIE GŁÓWNEGO ALBUMU
   album-renderer.js

   Budowanie rozkładówki, kieszonek, stron krajów i statystyk.
   Wymaga modułów: album-cards.js, album-stats.js,
   album-navigation.js oraz rdzenia script.js.
   ========================================================= */

/* =========================================================
   RENDEROWANIE STRONY PAŃSTWA
   ========================================================= */


/* =========================================================
   RENDEROWANIE STRONY PAŃSTWA
   ========================================================= */

function renderCurrentCountry() {
    const albumView = document.body.dataset.albumView;
    const legacyGrid = document.getElementById("sticker-grid");
    const leftGrid = document.getElementById("left-sticker-grid");
    const rightGrid = document.getElementById("right-sticker-grid");

    if (!legacyGrid || !leftGrid || !rightGrid) return;
    // Album renderuje kraje we wspólnej rozkładówce, bez osobnych podstron.
    const currentCountry = null;
    const albumShell = document.querySelector(".album");

    const leftPage = document.querySelector(".album-page-left");
    const rightPage = document.querySelector(".album-page-right");

    const isMobileAlbum = isMobileAlbumLayout();
    const pocketsPerPage = isMobileAlbum ? 30 : 60;

    const isSpecialView =
        albumView === "special" || albumView === "guest";

    const viewKey = isSpecialView
        ? albumView
        : "country:" + (currentCountry || "");

    const countryData = {
        AL: ["ALBANIA", "🇦🇱"],
        AD: ["ANDORA", "🇦🇩"],
        AM: ["ARMENIA", "🇦🇲"],
        AT: ["AUSTRIA", "🇦🇹"],
        AZ: ["AZERBEJDŻAN", "🇦🇿"],
        BE: ["BELGIA", "🇧🇪"],
        BY: ["BIAŁORUŚ", "🇧🇾"],
        BA: ["BOŚNIA I HERCEGOWINA", "🇧🇦"],
        BG: ["BUŁGARIA", "🇧🇬"],
        HR: ["CHORWACJA", "🇭🇷"],
        ME: ["CZARNOGÓRA", "🇲🇪"],
        CY: ["CYPR", "🇨🇾"],
        CZ: ["CZECHY", "🇨🇿"],
        DK: ["DANIA", "🇩🇰"],
        EE: ["ESTONIA", "🇪🇪"],
        FI: ["FINLANDIA", "🇫🇮"],
        FR: ["FRANCJA", "🇫🇷"],
        GR: ["GRECJA", "🇬🇷"],
        GE: ["GRUZJA", "🇬🇪"],
        ES: ["HISZPANIA", "🇪🇸"],
        NL: ["HOLANDIA", "🇳🇱"],
        IE: ["IRLANDIA", "🇮🇪"],
        IS: ["ISLANDIA", "🇮🇸"],
        KZ: ["KAZACHSTAN", "🇰🇿"],
        XK: ["KOSOWO", "🇽🇰"],
        LI: ["LIECHTENSTEIN", "🇱🇮"],
        LT: ["LITWA", "🇱🇹"],
        LU: ["LUKSEMBURG", "🇱🇺"],
        LV: ["ŁOTWA", "🇱🇻"],
        MK: ["MACEDONIA PÓŁNOCNA", "🇲🇰"],
        MT: ["MALTA", "🇲🇹"],
        MD: ["MOŁDAWIA", "🇲🇩"],
        MC: ["MONAKO", "🇲🇨"],
        DE: ["NIEMCY", "🇩🇪"],
        NO: ["NORWEGIA", "🇳🇴"],
        PL: ["POLSKA", "🇵🇱"],
        PT: ["PORTUGALIA", "🇵🇹"],
        RU: ["ROSJA", "🇷🇺"],
        RO: ["RUMUNIA", "🇷🇴"],
        SM: ["SAN MARINO", "🇸🇲"],
        RS: ["SERBIA", "🇷🇸"],
        SK: ["SŁOWACJA", "🇸🇰"],
        SI: ["SŁOWENIA", "🇸🇮"],
        CH: ["SZWAJCARIA", "🇨🇭"],
        SE: ["SZWECJA", "🇸🇪"],
        TR: ["TURCJA", "🇹🇷"],
        UA: ["UKRAINA", "🇺🇦"],
        VA: ["WATYKAN", "🇻🇦"],
        HU: ["WĘGRY", "🇭🇺"],
        GB: ["WIELKA BRYTANIA", "🇬🇧"],
        IT: ["WŁOCHY", "🇮🇹"],
        GUEST: ["GUEST", "👥"],
        VIP: ["VIP", "⭐"],
        HISTORIC: ["KARTY HISTORYCZNE", "🕰️"],
        STATS: ["STATYSTYKI", "📊"]
    };

    const allStickers = getStickers();
    let albumSlots = [];
    const countryOffsets = new Map();

    /* =====================================================
       OSOBNE WIDOKI VIP / GUEST
       ===================================================== */

    if (isSpecialView) {
        const stickers = allStickers
            .filter(function (sticker) {
                return albumView === "special"
                    ? sticker.owner === "special"
                    : sticker.owner === "guest";
            })
            .sort(function (a, b) {
                return a.plate.localeCompare(
                    b.plate,
                    "pl",
                    { numeric: true, sensitivity: "base" }
                );
            });

        albumSlots = stickers.map(function (sticker) {
            return {
                sticker: sticker,
                country: sticker.owner === "special" ? "VIP" : "GUEST"
            };
        });

        if (renderCurrentCountry._activeViewKey !== viewKey) {
            currentCountryPage = 1;
        }

        renderCurrentCountry._activeViewKey = viewKey;
    }

    /* =====================================================
       GŁÓWNY ALBUM — 51 KRAJÓW + GUEST + VIP
       ===================================================== */

    else {
        const countryOrder = [
            "AL", "AD", "AM", "AT", "AZ",
            "BE", "BY", "BA", "BG",
            "HR", "ME", "CY", "CZ",
            "DK", "EE", "FI", "FR",
            "GR", "GE", "ES", "NL",
            "IE", "IS", "KZ", "XK",
            "LI", "LT", "LU", "LV",
            "MK", "MT", "MD", "MC",
            "DE", "NO", "PL", "PT",
            "RU", "RO", "SM", "RS",
            "SK", "SI", "CH", "SE",
            "TR", "UA", "VA", "HU",
            "GB", "IT"
        ];

        const stickersByCountry = new Map();

        allStickers.forEach(function (sticker) {
            if (!sticker.country || sticker.owner === "other") return;

            // GUEST i VIP są dodawane osobno na końcu albumu.
            if (
                sticker.owner === "guest" ||
                sticker.owner === "special" ||
                sticker.owner === "historic"
            ) {
                return;
            }

            // Nieznane kraje nie dostają własnych stron.
            if (!countryOrder.includes(sticker.country)) {
                return;
            }

            if (!stickersByCountry.has(sticker.country)) {
                stickersByCountry.set(sticker.country, []);
            }

            stickersByCountry.get(sticker.country).push(sticker);
        });

        /* KRAJE — W USTALONEJ KOLEJNOŚCI */

        countryOrder.forEach(function (countryCode) {
            const countryStickers = (
                stickersByCountry.get(countryCode) || []
            ).slice().sort(function (a, b) {
                return a.plate.localeCompare(
                    b.plate,
                    "pl",
                    { numeric: true, sensitivity: "base" }
                );
            });

            countryOffsets.set(countryCode, albumSlots.length);

            const countryCapacity = Math.max(
                30,
                Math.ceil(countryStickers.length / 30) * 30
            );

            for (let i = 0; i < countryCapacity; i++) {
                albumSlots.push({
                    sticker: countryStickers[i] || null,
                    country: countryCode
                });
            }
        });

        /* KOLEKCJE SPECJALNE — GUEST, VIP I KARTY HISTORYCZNE */

        const specialCollections = [
            {
                code: "GUEST",
                owner: "guest"
            },
            {
                code: "VIP",
                owner: "special"
            },
            {
                code: "HISTORIC",
                owner: "historic"
            }
        ];

        specialCollections.forEach(function (collection) {
            const specialStickers = allStickers
                .filter(function (sticker) {
                    return sticker.owner === collection.owner;
                })
                .slice()
                .sort(function (a, b) {
                    return a.plate.localeCompare(
                        b.plate,
                        "pl",
                        { numeric: true, sensitivity: "base" }
                    );
                });

            const specialCapacity = Math.max(
                30,
                Math.ceil(specialStickers.length / 30) * 30
            );

            countryOffsets.set(
                collection.code,
                albumSlots.length
            );

            for (let i = 0; i < specialCapacity; i++) {
                albumSlots.push({
                    sticker: specialStickers[i] || null,
                    country: collection.code
                });
            }
        });

        // Ostatnia strona albumu: statystyki, bez dodatkowych pustych kieszonek.
        countryOffsets.set("STATS", albumSlots.length);
        for (let i = 0; i < 30; i++) {
            albumSlots.push({ sticker: null, country: "STATS" });
        }

        if (renderCurrentCountry._activeViewKey !== viewKey) {
            const countryStart =
                countryOffsets.get(currentCountry) || 0;

            currentCountryPage =
                Math.floor(countryStart / pocketsPerPage) + 1;
        }

        renderCurrentCountry._activeViewKey = viewKey;
    }

    /* =====================================================
       DYNAMICZNE NUMERY STRON W SPISIE TREŚCI
       ===================================================== */

    if (!isSpecialView) {
        if (typeof updateAlbumToc === "function") {
            updateAlbumToc(countryOffsets, pocketsPerPage);
        }
    }

    /* =====================================================
       LICZBA STRON I AKTUALNA POZYCJA
       ===================================================== */

    const totalPages = Math.max(
        1,
        Math.ceil(albumSlots.length / pocketsPerPage)
    );

    currentCountryPage = Math.max(
        1,
        Math.min(currentCountryPage, totalPages)
    );

    const startIndex =
        (currentCountryPage - 1) * pocketsPerPage;

    /* =====================================================
       METADANE STRONY
       ===================================================== */

    function updatePageMetadata(side, countryCode, pageStart) {
        const isLeft = side === "left";
        const page = isLeft ? leftPage : rightPage;

        const flag = document.getElementById(
            isLeft ? "left-country-flag" : "right-country-flag"
        );

        const title = document.getElementById(
            isLeft ? "left-country-title" : "right-country-title"
        );

        const code = document.getElementById(
            isLeft ? "left-country-code" : "right-country-code"
        );

        const footerCountry = document.getElementById(
            isLeft ? "left-page-country" : "right-page-country"
        );

        const footerNumber = document.getElementById(
            isLeft ? "left-page-number" : "right-page-number"
        );

        const data = countryData[countryCode] || [
            countryCode || "EUROPA",
            "🌍"
        ];

        const name = data[0];
        const emoji = data[1];
        const displayCode = countryCode === "HISTORIC" ? "HIST" : countryCode || "EU";

        page.dataset.country =
            countryCode === "GUEST" || countryCode === "VIP"
                ? countryCode
                : (countryCode || "SPECIAL");

        /* KOLOR KARTKI — STAŁY DLA CAŁEGO KRAJU */

        /* Paleta ułożona tak, aby sąsiadujące kraje
           miały możliwie różne kolory */

        const countryColors = [
            "#55A9E8", // jasny niebieski
            "#65B96A", // zielony
            "#3567C8", // głęboki niebieski
            "#E875A4", // różowy
            "#36BDB3", // turkusowy
            "#95613F", // brązowy
            "#E76B59", // czerwony
            "#9299A3"  // szary
        ];

        let pageColor;

        if (countryCode === "GUEST") {
            pageColor = "#9870D8";
        } else if (countryCode === "VIP") {
            pageColor = "#D5AE38";
        } else if (countryCode === "HISTORIC") {
            pageColor = "#d9cdb5";
        } else if (countryCode === "STATS") {
            pageColor = "#4D746B";
        } else {
            const countryIndex =
                Array.from(countryOffsets.keys()).indexOf(countryCode);

            pageColor =
                countryColors[countryIndex % countryColors.length];
        }

        page.style.setProperty("--page-color", pageColor);

        /* Nagłówek — ten sam kolor, ale o 20% ciemniejszy */

        page.style.setProperty(
            "--page-header-color",
            `color-mix(in srgb, ${pageColor} 80%, black 20%)`
        );

        flag.textContent = emoji;
        title.textContent = name;
        code.textContent = displayCode;
        footerCountry.textContent = name;

        const subtitle = page.querySelector(".album-page-subtitle");
        if (subtitle) {
            subtitle.textContent = countryCode === "STATS"
                ? "PODSUMOWANIE TWOJEJ KOLEKCJI"
                : countryCode === "HISTORIC"
                    ? "HISTORYCZNE ZAKRESY OBOWIĄZYWANIA TABLIC"
                    : "EUROPEAN REGISTRATION PLATES";
        }

        const physicalPageNumber =
            Math.floor(pageStart / 30) + 3;

        footerNumber.textContent =
            String(physicalPageNumber).padStart(3, "0");

        page.hidden = false;
    }

    /* =====================================================
       CZYSZCZENIE SIATEK
       ===================================================== */

    leftGrid.innerHTML = "";
    rightGrid.innerHTML = "";
    leftGrid.classList.remove("album-stats-grid");
    rightGrid.classList.remove("album-stats-grid");
    legacyGrid.innerHTML = "";

    leftPage.hidden = false;
    rightPage.hidden = isMobileAlbum;

    /* =====================================================
       TWORZENIE KIESZONEK
       ===================================================== */

    function createPocket(globalIndex) {
        const slot = albumSlots[globalIndex] || null;
        const sticker = slot ? slot.sticker : null;

        const pocketNumber = globalIndex + 1;

        const pocket = document.createElement("div");
        pocket.className = "album-pocket";

        if (sticker) {
            pocket.classList.add("album-pocket-filled");

            const article = createStickerCard(
                sticker,
                pocketNumber
            );

            pocket.appendChild(article);
        } else {
            pocket.classList.add("album-pocket-empty");

            const number = document.createElement("span");
            number.className = "album-pocket-number";
            number.textContent =
                String(pocketNumber).padStart(3, "0");

            const label = document.createElement("span");
            label.className = "album-pocket-label";
            label.textContent = "MIEJSCE NA KARTĘ";

            pocket.appendChild(number);
            pocket.appendChild(label);
        }

        return pocket;
    }

    /* =====================================================
       LEWA STRONA — 30 POZYCJI
       ===================================================== */

    const leftCountrySlot = albumSlots[startIndex];

    updatePageMetadata(
        "left",
        leftCountrySlot ? leftCountrySlot.country : currentCountry,
        startIndex
    );

    if (leftCountrySlot && leftCountrySlot.country === "STATS") {
        renderStatsDashboard(leftGrid, allStickers);
    } else {
        for (let i = 0; i < 30; i++) {
            leftGrid.appendChild(
                createPocket(startIndex + i)
            );
        }
    }

    /* =====================================================
       PRAWA STRONA — 30 POZYCJI
       ===================================================== */

    if (!isMobileAlbum) {
        const rightStart = startIndex + 30;
        const rightCountrySlot = albumSlots[rightStart];

        if (rightCountrySlot) {
            updatePageMetadata(
                "right",
                rightCountrySlot.country,
                rightStart
            );

            if (rightCountrySlot.country === "STATS") {
                renderStatsDashboard(rightGrid, allStickers);
            } else {
                for (let i = 0; i < 30; i++) {
                    rightGrid.appendChild(
                        createPocket(rightStart + i)
                    );
                }
            }

            rightPage.hidden = false;
        } else {
            rightPage.hidden = true;
        }
    }

    /* =====================================================
       PUSTA KOLEKCJA W WIDOKU SPECJALNYM
       ===================================================== */

    if (isSpecialView && albumSlots.length === 0) {
        leftGrid.innerHTML = "";

        const empty = document.createElement("div");
        empty.className = "album-empty";
        empty.textContent = "TEN ALBUM JEST OBECNIE PUSTY";

        leftGrid.appendChild(empty);
    }

    /* =====================================================
       KOLOR ALBUMU — AKTUALNA LEWA STRONA
       ===================================================== */

    if (albumShell) {
        albumShell.dataset.country =
            leftCountrySlot && leftCountrySlot.country
                ? leftCountrySlot.country
                : (currentCountry || "AL");
    }

    /* =====================================================
       NAWIGACJA
       ===================================================== */

    const oldPagination =
        document.getElementById("album-pagination");

    if (oldPagination) oldPagination.remove();

    const pagination = document.createElement("div");
    pagination.id = "album-pagination";
    pagination.className = "album-pagination";

    const previousButton = document.createElement("button");
    previousButton.textContent = "← POPRZEDNIA";
    previousButton.disabled = false;

    previousButton.addEventListener("click", function () {

        if (currentCountryPage === 1) {
            if (typeof showAlbumFrontmatter === "function") {
                showAlbumFrontmatter();
            }
            return;
        }

        currentCountryPage--;
        renderCurrentCountry();

    });


    const nextButton = document.createElement("button");
    nextButton.textContent = "NASTĘPNA →";
    nextButton.disabled = currentCountryPage === totalPages;

    nextButton.addEventListener("click", function () {
        currentCountryPage++;
        renderCurrentCountry();
    });

    const tocButton = document.createElement("button");
    tocButton.id = "album-toc-return";
    tocButton.textContent = "☷ SPIS TREŚCI";

    tocButton.addEventListener("click", function () {
        if (typeof showAlbumFrontmatter === "function") {
            showAlbumFrontmatter();
        }
    });

    pagination.appendChild(previousButton);
    pagination.appendChild(nextButton);
    pagination.appendChild(tocButton);

    const spread = document.getElementById("album-spread");

    if (spread && spread.parentNode) {

        pagination.hidden = spread.hidden;

        spread.parentNode.insertBefore(pagination, spread);

} else {

    console.error(
        "Nie znaleziono kontenera album-spread."
    );

}

} // KONIEC renderCurrentCountry()
