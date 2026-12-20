/* =========================================================
   ALBUM TABLIC — PRYWATNE ZDJĘCIA KART
   Każda karta może mieć własne zdjęcie w prywatnym Storage.
   Dostęp: wyłącznie właściciel danej karty.
   ========================================================= */
(function () {
    "use strict";

    const BUCKET = "private-plate-photos";
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const FILE_TYPES = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };
    const EXTENSIONS = ["jpg", "png", "webp"];

    let fileInput = null;
    let activeButton = null;
    let activeSticker = null;
    let photoIndexPromise = null;
    const photoIndex = new Map();

    function getClient() {
        return window.albumAuth && window.albumAuth.client;
    }

    function getCurrentUser() {
        return window.albumAuth && window.albumAuth.currentUser;
    }

    function getCardDetails(sticker) {
        const user = getCurrentUser();
        if (!user || !sticker || !sticker.id || !sticker.country) return null;

        const id = String(sticker.id);
        const country = String(sticker.country).toUpperCase();

        // Identyfikatory i kody krajów muszą być bezpieczne jako segmenty ścieżki.
        if (!/^[A-Za-z0-9_-]+$/.test(id) || !/^[A-Z]{2,3}$/.test(country)) {
            return null;
        }

        return {
            userId: user.id,
            id: id,
            country: country,
            folder: user.id + "/" + country
        };
    }

    function getObjectPath(details, extension) {
        return details.folder + "/" + details.id + "." + extension;
    }

    async function loadPhotoIndex() {
        if (photoIndexPromise) return photoIndexPromise;

        const client = getClient();
        const user = getCurrentUser();
        if (!client || !user) throw new Error("Brak aktywnej sesji.");

        photoIndexPromise = (async function () {
            photoIndex.clear();

            // Najpierw pobieramy katalogi krajów, a potem listę zdjęć w każdym z nich.
            const { data: folders, error: folderError } = await client.storage
                .from(BUCKET)
                .list(user.id, { limit: 1000 });

            if (folderError) throw folderError;

            const countryFolders = (folders || []).filter(function (entry) {
                return entry && !entry.id && /^[A-Z]{2,3}$/.test(entry.name || "");
            });

            const results = await Promise.all(countryFolders.map(function (folder) {
                return client.storage
                    .from(BUCKET)
                    .list(user.id + "/" + folder.name, { limit: 1000 });
            }));

            results.forEach(function (result, index) {
                if (result.error) throw result.error;

                (result.data || []).forEach(function (file) {
                    if (!file || !file.id || !file.name) return;

                    const match = file.name.match(/^([A-Za-z0-9_-]+)\.(jpg|png|webp)$/i);
                    if (!match) return;

                    const stickerId = match[1];
                    const extension = match[2].toLowerCase();
                    const country = countryFolders[index].name;
                    photoIndex.set(
                        stickerId,
                        user.id + "/" + country + "/" + stickerId + "." + extension
                    );
                });
            });

            return photoIndex;
        })();

        try {
            return await photoIndexPromise;
        } catch (error) {
            photoIndexPromise = null;
            throw error;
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

    function showButtonAsEmpty(button, sticker, changeButton) {
        button.dataset.photoPath = "";
        if (changeButton) changeButton.hidden = true;
        button.classList.remove("is-ready");
        button.classList.add("is-empty");
        button.textContent = "📷";
        button.title = "Dodaj prywatne zdjęcie tej karty";
        button.setAttribute(
            "aria-label",
            "Dodaj prywatne zdjęcie tablicy " + sticker.country + " " + (sticker.plate || "")
        );
    }

    function showButtonAsReady(button, sticker, path, changeButton) {
        button.dataset.photoPath = path;
        if (changeButton) changeButton.hidden = false;
        button.classList.remove("is-empty");
        button.classList.add("is-ready");
        button.textContent = "📷";
        button.title = "Otwórz prywatne zdjęcie tej karty";
        button.setAttribute(
            "aria-label",
            "Otwórz prywatne zdjęcie tablicy " + sticker.country + " " + (sticker.plate || "")
        );
    }

    async function openPrivatePhoto(button, sticker) {
        const client = getClient();
        const path = button.dataset.photoPath;
        if (!client || !path) return;

        button.disabled = true;
        try {
            const { data, error } = await client.storage
                .from(BUCKET)
                .createSignedUrl(path, 300);

            if (error || !data || !data.signedUrl) {
                button.dataset.photoPath = "";
                showButtonAsEmpty(button, sticker || { country: "", plate: "" }, button._photoChangeButton);
                alert("Nie udało się odnaleźć zdjęcia. Możesz dodać je ponownie.");
                return;
            }

            // Ta sama karta przeglądarki — działa również na telefonach bez popupów.
            window.location.assign(data.signedUrl);
        } catch (error) {
            alert("Nie udało się otworzyć zdjęcia: " + (error.message || "spróbuj ponownie."));
        } finally {
            button.disabled = false;
        }
    }

    function openFilePicker(sticker, button) {
        activeSticker = sticker;
        activeButton = button;
        ensureFileInput();

        // Wywołanie synchronicznie w reakcji na kliknięcie / długie przytrzymanie.
        fileInput.value = "";
        fileInput.click();
    }

    async function uploadSelectedFile(file) {
        if (!file || !activeButton || !activeSticker) return;

        const extension = FILE_TYPES[file.type];
        if (!extension) {
            alert("Wybierz zdjęcie JPG, PNG lub WebP.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            alert("Zdjęcie jest za duże. Maksymalny rozmiar to 5 MB.");
            return;
        }

        const client = getClient();
        const details = getCardDetails(activeSticker);
        const button = activeButton;
        const sticker = activeSticker;

        if (!client || !details) {
            alert("Nie znaleziono aktywnego konta lub prawidłowej karty. Zaloguj się ponownie.");
            return;
        }

        button.disabled = true;
        button.textContent = "…";

        try {
            await loadPhotoIndex();

            const oldPath = photoIndex.get(details.id);
            const newPath = getObjectPath(details, extension);
            const { error: uploadError } = await client.storage
                .from(BUCKET)
                .upload(newPath, file, {
                    contentType: file.type,
                    upsert: oldPath === newPath,
                    cacheControl: "3600"
                });

            if (uploadError) throw uploadError;

            // Najpierw zapisujemy nowe zdjęcie. Dopiero po sukcesie usuwamy poprzednie,
            // żeby błędny plik lub błąd uploadu nie pozbawił użytkownika starej fotografii.
            if (oldPath && oldPath !== newPath) {
                const { error: removeError } = await client.storage
                    .from(BUCKET)
                    .remove([oldPath]);
                if (removeError) {
                    await client.storage.from(BUCKET).remove([newPath]);
                    throw removeError;
                }
            }

            photoIndex.set(details.id, newPath);
            showButtonAsReady(button, sticker, newPath, button._photoChangeButton);
            alert("Prywatne zdjęcie zostało zapisane przy karcie " + sticker.country + " " + sticker.plate + ".");
        } catch (error) {
            console.error("Błąd prywatnego zdjęcia:", error);
            const oldPath = photoIndex.get(details.id);
            if (oldPath) showButtonAsReady(button, sticker, oldPath, button._photoChangeButton);
            else showButtonAsEmpty(button, sticker, button._photoChangeButton);
            alert("Nie udało się zapisać zdjęcia: " + (error.message || "spróbuj ponownie."));
        } finally {
            button.disabled = false;
            fileInput.value = "";
            activeButton = null;
            activeSticker = null;
        }
    }

    function readPendingScannerPhoto() {
        return new Promise(function (resolve, reject) {
            const request = indexedDB.open("album-tablic-scanner", 1);
            request.onupgradeneeded = function () {
                if (!request.result.objectStoreNames.contains("photos")) {
                    request.result.createObjectStore("photos");
                }
            };
            request.onerror = function () {
                reject(request.error || new Error("Nie udało się odczytać zdjęcia ze skanera."));
            };
            request.onsuccess = function () {
                const db = request.result;
                const tx = db.transaction("photos", "readonly");
                const getRequest = tx.objectStore("photos").get("pending");
                getRequest.onsuccess = function () {
                    resolve(getRequest.result || null);
                    db.close();
                };
                getRequest.onerror = function () {
                    db.close();
                    reject(getRequest.error || new Error("Nie udało się odczytać zdjęcia."));
                };
            };
        });
    }

    function deletePendingScannerPhoto() {
        return new Promise(function (resolve, reject) {
            const request = indexedDB.open("album-tablic-scanner", 1);
            request.onupgradeneeded = function () {
                if (!request.result.objectStoreNames.contains("photos")) {
                    request.result.createObjectStore("photos");
                }
            };
            request.onerror = function () {
                reject(request.error || new Error("Nie udało się wyczyścić zdjęcia tymczasowego."));
            };
            request.onsuccess = function () {
                const db = request.result;
                const tx = db.transaction("photos", "readwrite");
                tx.objectStore("photos").delete("pending");
                tx.oncomplete = function () {
                    db.close();
                    resolve();
                };
                tx.onerror = function () {
                    db.close();
                    reject(tx.error || new Error("Nie udało się wyczyścić zdjęcia tymczasowego."));
                };
            };
        });
    }

    async function uploadPhotoForSticker(sticker, file) {
        const client = getClient();
        const details = getCardDetails(sticker);
        const extension = file && FILE_TYPES[file.type];
        if (!client || !details) throw new Error("Brak aktywnej sesji lub prawidłowej karty.");
        if (!extension) throw new Error("Zdjęcie musi być w formacie JPG, PNG lub WebP.");
        if (file.size > MAX_FILE_SIZE) throw new Error("Zdjęcie przekracza limit 5 MB.");

        await loadPhotoIndex();
        const oldPath = photoIndex.get(details.id);
        const newPath = getObjectPath(details, extension);
        const { error: uploadError } = await client.storage.from(BUCKET).upload(newPath, file, {
            contentType: file.type,
            upsert: oldPath === newPath,
            cacheControl: "3600"
        });
        if (uploadError) throw uploadError;

        if (oldPath && oldPath !== newPath) {
            const { error: removeError } = await client.storage.from(BUCKET).remove([oldPath]);
            if (removeError) {
                await client.storage.from(BUCKET).remove([newPath]);
                throw removeError;
            }
        }
        photoIndex.set(details.id, newPath);
        return newPath;
    }

    window.attachPendingScannerPhoto = async function (sticker) {
        const blob = await readPendingScannerPhoto();
        if (!blob) return false;
        const file = new File([blob], "scanner-capture.jpg", {
            type: blob.type || "image/jpeg",
            lastModified: Date.now()
        });
        await uploadPhotoForSticker(sticker, file);
        await deletePendingScannerPhoto();
        return true;
    };

    async function initializeButton(sticker, button, changeButton) {
        const details = getCardDetails(sticker);
        if (!details) {
            button.disabled = true;
            button.title = "Zdjęcia dostępne po zalogowaniu";
            return;
        }

        try {
            await loadPhotoIndex();
            const path = photoIndex.get(details.id);

            if (path) {
                showButtonAsReady(button, sticker, path, changeButton);
            } else {
                showButtonAsEmpty(button, sticker, changeButton);
            }
        } catch (error) {
            console.warn("Nie udało się sprawdzić zdjęcia karty:", sticker.id, error);
            showButtonAsEmpty(button, sticker, changeButton);
        }
    }

    window.initializePrivateStickerPhoto = function (sticker, button, changeButton) {
        ensureFileInput();

        button.type = "button";
        button.classList.add("sticker-photo-indicator");
        button.classList.add("is-empty");
        button.textContent = "📷";
        button.disabled = false;
        button._photoChangeButton = changeButton || null;

        if (changeButton) {
            changeButton.type = "button";
            changeButton.classList.add("sticker-photo-change");
            changeButton.textContent = "✎";
            changeButton.title = "Zmień zdjęcie tej karty";
            changeButton.setAttribute("aria-label", "Zmień prywatne zdjęcie tablicy " + sticker.country + " " + (sticker.plate || ""));
            changeButton.hidden = true;
            changeButton.addEventListener("click", function () {
                openFilePicker(sticker, button);
            });
        }

        button.addEventListener("click", function () {
            if (button.dataset.photoPath) {
                void openPrivatePhoto(button, sticker);
            } else {
                openFilePicker(sticker, button);
            }
        });

        // Prawy klik / długie przytrzymanie pozwala podmienić istniejące zdjęcie.
        button.addEventListener("contextmenu", function (event) {
            if (!button.dataset.photoPath) return;
            event.preventDefault();
            openFilePicker(sticker, button);
        });

        void initializeButton(sticker, button, changeButton);
    };
})();
