/* =========================================================
   ALBUM TABLIC — WIDOKI KOLEKCJI SPECJALNYCH
   album-special-views.js

   Renderowanie osobnych stron GUEST i VIP.
   Dane pochodzą z cache pobranego przez script.js.
   ========================================================= */

function renderSpecialCollectionView() {
    const view = document.body.dataset.albumView;

    if (view !== "guest" && view !== "special") {
        return;
    }

    const grid = document.getElementById("sticker-grid");
    if (!grid) return;

    const owner = view === "guest" ? "guest" : "special";

    const stickers = getStickers()
        .filter(sticker => sticker.owner === owner)
        .slice()
        .sort((a, b) => String(a.plate || "").localeCompare(
            String(b.plate || ""),
            "pl",
            { numeric: true, sensitivity: "base" }
        ));

    grid.innerHTML = "";

    stickers.forEach((sticker, index) => {
        grid.appendChild(createStickerCard(sticker, index + 1));
    });

    const counter = document.getElementById("country-sticker-count");
    if (counter) {
        const count = stickers.length;
        const lastTwo = count % 100;
        const lastDigit = count % 10;
        const noun = count === 1
            ? "KARTA"
            : lastTwo < 12 || lastTwo > 14
                ? (lastDigit >= 2 && lastDigit <= 4 ? "KARTY" : "KART")
                : "KART";

        counter.textContent = count + " " + noun;
    }

    if (stickers.length === 0) {
        const empty = document.createElement("p");
        empty.className = "album-empty";
        empty.textContent = "TA KOLEKCJA JEST OBECNIE PUSTA";
        grid.appendChild(empty);
    }
}
