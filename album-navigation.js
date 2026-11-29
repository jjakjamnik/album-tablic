/* =========================================================
   ALBUM TABLIC — NAWIGACJA GŁÓWNEGO ALBUMU
   album-navigation.js

   Obsługa spisu treści, pierwszej rozkładówki i paginacji.
   Korzysta ze stanu i helperów z script.js.
   ========================================================= */

/* =========================================================
   NAWIGACJA GŁÓWNEGO ALBUMU
   ========================================================= */

function initializeAlbumNavigation() {

    if (document.body.dataset.pageType !== "album") {
        return;
    }

    // OBSŁUGA KLIKNIĘĆ W SPISIE TREŚCI

    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!target || typeof target.closest !== "function") {
            return;
        }

        const link = target.closest("[data-country-jump]");

        if (!link) {
            return;
        }

        event.preventDefault();

        const spreadIndex = Number(
            link.dataset.albumSpreadIndex
        );

        if (!Number.isFinite(spreadIndex)) {
            return;
        }

        const frontmatter =
            document.getElementById("album-frontmatter");

        const spread =
            document.getElementById("album-spread");

        const frontmatterNavigation =
            document.querySelector(".album-frontmatter-navigation");

        const pagination =
            document.getElementById("album-pagination");

        if (frontmatter) {
            frontmatter.hidden = true;
        }

        if (frontmatterNavigation) {
            frontmatterNavigation.hidden = true;
        }

        if (spread) {
            spread.hidden = false;
        }

        currentCountryPage = spreadIndex + 1;

        refreshAlbumView();

        if (pagination) {
            pagination.hidden = false;
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // PIERWSZA ROZKŁADÓWKA — NAWIGACJA MOBILNA

    setFrontmatterMobilePage("form");

    const frontmatterPreviousButton =
        document.querySelector(
            ".album-frontmatter-navigation .album-page-nav:first-child"
        );

    if (frontmatterPreviousButton) {

        frontmatterPreviousButton.addEventListener("click", function () {

            if (isMobileAlbumLayout()) {
                setFrontmatterMobilePage("form");

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            }

        });

    }


    // FORMULARZ → SPIS TREŚCI → PIERWSZY KRAJ

    const frontmatterNextButton =
        document.getElementById("album-frontmatter-next");

    if (frontmatterNextButton) {

        frontmatterNextButton.addEventListener("click", function () {

            const isMobile =
                isMobileAlbumLayout();

            if (
                isMobile &&
                currentFrontmatterPage === "form"
            ) {

                setFrontmatterMobilePage("toc");

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                return;
            }

            const firstCountryLink =
                document.querySelector(
                    "#album-toc-countries [data-country-jump]"
                );

            if (firstCountryLink) {
                firstCountryLink.click();
            }

        });

    }

}


/* =========================================================
   POWRÓT DO SPISU TREŚCI
   ========================================================= */

function showAlbumFrontmatter() {

    // Na telefonie powrót prowadzi do spisu treści.
    setFrontmatterMobilePage("toc");

    const frontmatter =
        document.getElementById("album-frontmatter");

    const spread =
        document.getElementById("album-spread");

    const pagination =
        document.getElementById("album-pagination");

    const frontmatterNavigation =
        document.querySelector(".album-frontmatter-navigation");

    if (frontmatter) {
        frontmatter.hidden = false;
    }

    if (frontmatterNavigation) {
        frontmatterNavigation.hidden = false;
    }

    if (spread) {
        spread.hidden = true;
    }

    if (pagination) {
        pagination.hidden = true;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================================
   AKTUALIZACJA NUMERÓW STRON SPISU TREŚCI
   ========================================================= */

function updateAlbumToc(countryOffsets, pocketsPerPage) {

    const links = document.querySelectorAll(
        "[data-country-jump]"
    );

    links.forEach(function (link) {

        const countryCode =
            link.dataset.countryJump;

        const offset =
            countryOffsets.get(countryCode);

        if (offset === undefined) {
            return;
        }

        const spreadIndex =
            Math.floor(offset / pocketsPerPage);

        link.dataset.albumSpreadIndex =
            spreadIndex;

        let pageNumber =
            link.querySelector(".album-toc-page");

        if (!pageNumber) {
            pageNumber = document.createElement("span");
            pageNumber.className = "album-toc-page";
            link.appendChild(pageNumber);
        }

        const physicalPage =
            Math.floor(offset / 30) + 3;

        pageNumber.textContent =
            String(physicalPage).padStart(3, "0");

    });

}
