/* =========================================================
   PRYWATNE ZDJĘCIE — TEST KARTY UZBEKISTANU
   Jedno zdjęcie, jedna karta, jedno konto właściciela.
   ========================================================= */
(function () {
    "use strict";

    const BUCKET = "private-plate-photos";
    const OWNER_ID = "1e24c04f-9068-4d96-bb22-7c6ff1b0efc2";
    const STICKER_ID = "mwxn3us2-0s52ve0x";
    const OBJECT_PATH = OWNER_ID + "/UZ/" + STICKER_ID + ".jpg";
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

    let fileInput = null;
    let activeButton = null;
    let checking = false;

    function isTargetCard(sticker) {
        return Boolean(
            sticker &&
            sticker.id === STICKER_ID &&
            sticker.country === "UZ" &&
            window.albumAuth &&
            window.albumAuth.currentUser &&
            window.albumAuth.currentUser.id === OWNER_ID
        );
    }

    function getClient() {
        return window.albumAuth && window.albumAuth.client;
    }

    async function openPrivatePhoto(button) {
        const client = getClient();
        if (!client) return;

        button.disabled = true;
        try {
            const { data, error } = await client.storage
                .from(BUCKET)
                .createSignedUrl(OBJECT_PATH, 300);

            if (error || !data || !data.signedUrl) {
                button.classList.remove("is-ready");
                button.classList.add("is-empty");
                button.title = "Dodaj prywatne zdjęcie tej tablicy";
                button.textContent = "📷";
                button.disabled = false;
                alert("Nie znaleziono jeszcze zdjęcia. Dotknij ikonę aparatu ponownie, aby wybrać plik.");
                return;
            }

            // Nawigacja w tej samej karcie omija blokowanie popupów na telefonach.
            window.location.assign(data.signedUrl);
        } catch (error) {
            alert("Nie udało się otworzyć prywatnego zdjęcia: " + error.message);
        } finally {
            button.disabled = false;
        }
    }

    async function uploadSelectedFile(file) {
        if (!file || !activeButton) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            alert("Wybierz zdjęcie JPG, PNG lub WebP.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            alert("Zdjęcie jest za duże. Maksymalny rozmiar to 5 MB.");
            return;
        }

        const client = getClient();
        if (!client) {
            alert("Nie znaleziono aktywnej sesji Supabase. Zaloguj się ponownie.");
            return;
        }

        const button = activeButton;
        button.disabled = true;
        button.textContent = "…";

        try {
            // Usunięcie poprzedniej wersji pozwala bezpiecznie zastąpić testowe zdjęcie.
            const { error: removeError } = await client.storage
                .from(BUCKET)
                .remove([OBJECT_PATH]);

            if (removeError) throw removeError;

            const { error: uploadError } = await client.storage
                .from(BUCKET)
                .upload(OBJECT_PATH, file, {
                    contentType: file.type,
                    upsert: false,
                    cacheControl: "3600"
                });

            if (uploadError) throw uploadError;

            button.classList.remove("is-empty");
            button.classList.add("is-ready");
            button.textContent = "📷";
            button.title = "Otwórz prywatne zdjęcie tablicy";
            button.setAttribute("aria-label", "Otwórz prywatne zdjęcie tablicy Uzbekistan");
            alert("Prywatne zdjęcie tablicy UZ zostało zapisane na Twoim koncie.");
        } catch (error) {
            console.error("Błąd prywatnego zdjęcia UZ:", error);
            button.classList.remove("is-ready");
            button.classList.add("is-empty");
            button.textContent = "📷";
            button.title = "Dodaj prywatne zdjęcie tej tablicy";
            alert("Nie udało się przesłać zdjęcia: " + (error.message || "spróbuj ponownie."));
        } finally {
            button.disabled = false;
            fileInput.value = "";
            activeButton = null;
        }
    }

    function ensureFileInput() {
        if (fileInput) return;

        fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/jpeg,image/png,image/webp";
        fileInput.hidden = true;
        fileInput.addEventListener("change", function () {
            const file = fileInput.files && fileInput.files[0];
            void uploadSelectedFile(file);
        });
        document.body.appendChild(fileInput);
    }

    async function initializeButton(button) {
        if (checking) return;
        checking = true;
        try {
            const client = getClient();
            if (!client) return;

            const { data, error } = await client.storage
                .from(BUCKET)
                .createSignedUrl(OBJECT_PATH, 300);

            if (!error && data && data.signedUrl) {
                button.classList.remove("is-empty");
                button.classList.add("is-ready");
                button.title = "Otwórz prywatne zdjęcie tablicy";
                button.setAttribute("aria-label", "Otwórz prywatne zdjęcie tablicy Uzbekistan");
            } else {
                button.classList.remove("is-ready");
                button.classList.add("is-empty");
                button.title = "Dodaj prywatne zdjęcie tej tablicy";
                button.setAttribute("aria-label", "Dodaj prywatne zdjęcie tablicy Uzbekistan");
            }
        } finally {
            checking = false;
        }
    }

    window.initializePrivateStickerPhoto = function (sticker, button) {
        if (!isTargetCard(sticker)) return;

        ensureFileInput();
        button.type = "button";
        button.classList.add("sticker-photo-indicator");
        button.classList.add("is-empty");
        button.textContent = "📷";
        button.title = "Sprawdzanie prywatnego zdjęcia…";
        button.setAttribute("aria-label", "Prywatne zdjęcie tablicy Uzbekistan");
        button.disabled = false;

        button.addEventListener("click", function () {
            activeButton = button;

            // Przy pustej ikonie otwieramy systemowy wybór pliku
            // synchronicznie w reakcji na dotknięcie (wymóg Androida/iOS).
            if (!button.classList.contains("is-ready")) {
                fileInput.value = "";
                fileInput.click();
                return;
            }

            void openPrivatePhoto(button);
        });

        void initializeButton(button);
    };
})();
