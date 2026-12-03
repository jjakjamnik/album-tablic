/* =========================================================
   ALBUM TABLIC — USTAWIENIA KONTA
   Profil, kraj domowy, avatar i preferencje powiadomień
   ========================================================= */
(function () {
    "use strict";
    if (!window.albumAuth || !window.albumAuth.client) return;
    const client = window.albumAuth.client;
    const VAPID_PUBLIC_KEY = "BFeg9CUeX_V9CbAHYEpIG7_VvDBJcNvcgvSdKqnSky1YsBRCzpAoKO3FAMv-kl297CQIP8ZclYK7pQN468KoO10";
    let pushSubscription = null;
    let activeUser = null, currentProfile = null, selectedAvatarBlob = null, modal = null, form = null;
    const THEME_KEY = "albumTablicTheme";
    function applyAlbumTheme(theme) {
        const selected = ["light", "dark", "night", "pink", "auto"].includes(theme) ? theme : "light";
        const effective = selected === "auto" ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : selected;
        document.documentElement.dataset.albumTheme = effective;
        if (document.body) document.body.dataset.albumTheme = effective;
        try { localStorage.setItem(THEME_KEY, selected); } catch (error) {}
        const color = document.querySelector('meta[name="theme-color"]');
        if (color) color.setAttribute("content", effective === "light" ? "#eee6d6" : effective === "night" ? "#14243a" : effective === "pink" ? "#f8dce9" : "#252a30");
    }
    window.applyAlbumTheme = applyAlbumTheme;
    try { applyAlbumTheme(localStorage.getItem(THEME_KEY) || "light"); } catch (error) { applyAlbumTheme("light"); }
    if (window.matchMedia) {
        const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
        colorScheme.addEventListener ? colorScheme.addEventListener("change", () => {
            let selected = "light";
            try { selected = localStorage.getItem(THEME_KEY) || "light"; } catch (error) {}
            if (selected === "auto") applyAlbumTheme("auto");
        }) : colorScheme.addListener(() => {
            let selected = "light";
            try { selected = localStorage.getItem(THEME_KEY) || "light"; } catch (error) {}
            if (selected === "auto") applyAlbumTheme("auto");
        });
    }

    function create(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createIdentityRow(label, page) {
        if (!label || label.dataset.settingsReady === "true") return;
        const row = create("div", "account-identity-row");
        const avatar = create("img", "account-avatar-small");
        avatar.alt = "Awatar";
        avatar.hidden = true;
        const placeholder = create("span", "account-avatar-placeholder", "👤");
        const button = create("button", "account-settings-trigger", "⚙");
        button.type = "button";
        button.title = "Ustawienia konta";
        button.setAttribute("aria-label", "Otwórz ustawienia konta");
        button.addEventListener("click", openSettings);
        label.parentNode.insertBefore(row, label);
        row.appendChild(avatar);
        row.appendChild(placeholder);
        row.appendChild(label);
        const country = create("span", "account-home-country");
        country.hidden = true;
        row.appendChild(country);
        row.appendChild(button);
        label.dataset.settingsReady = "true";
        row.dataset.page = page;
    }

    function createModal() {
        if (modal) return;
        modal = create("div", "account-settings-overlay");
        modal.hidden = true;
        modal.innerHTML =
            '<section class="account-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="account-settings-title">' +
              '<header class="account-settings-header"><div><h2 id="account-settings-title">USTAWIENIA KONTA</h2><p>Twój profil kolekcjonera</p></div><button type="button" class="account-settings-close" aria-label="Zamknij">×</button></header>' +
              '<form class="account-settings-form">' +
                '<div class="account-settings-avatar-row"><div class="account-settings-avatar-preview-wrap"><img class="account-settings-avatar-preview" alt="Podgląd awatara" hidden><span class="account-settings-avatar-placeholder">👤</span></div>' +
                '<div class="account-settings-avatar-actions"><label for="account-avatar-file">ZDJĘCIE PROFILOWE</label><input id="account-avatar-file" type="file" accept="image/png,image/jpeg,image/webp"><small>Automatycznie zmniejszamy zdjęcie do maks. 256 × 256 px.</small></div></div>' +
                '<label class="account-settings-field"><span>LOGIN / NICK</span><input id="account-settings-username" type="text" minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocomplete="nickname" required><small>3–24 znaki: litery bez polskich znaków, cyfry lub podkreślenie. To również login do konta.</small></label>' +
                '<label class="account-settings-field"><span>KRAJ DOMOWY</span><select id="account-settings-country"><option value="">— NIE USTAWIONO —</option></select><small>Kraj, który będzie wyświetlany przy Twoim profilu kolekcjonera.</small></label>' +
                '<label class="account-settings-field account-settings-theme-field"><span>WYGLĄD APLIKACJI</span><select id="account-settings-theme"><option value="light">JASNY — KREMOWY</option><option value="dark">GRAFITOWY — CIEMNY</option><option value="night">NOCNY — PRZYGASZONY GRANAT</option><option value="pink">RÓŻOWY — CUKIERKOWY</option><option value="auto">AUTOMATYCZNY — WEDŁUG TELEFONU</option></select><small>Motyw zostanie zapamiętany na Twoim koncie.</small></label>' +
                '<div class="account-settings-notifications"><h3>POWIADOMIENIA</h3><label><input id="account-notify-stickers" type="checkbox"><span>Nowe tablice dodane przez znajomych</span></label><label><input id="account-notify-online" type="checkbox"><span>Znajomi pojawiający się online</span></label><div class="account-settings-push"><button id="account-push-toggle" type="button">WŁĄCZ POWIADOMIENIA PUSH</button><small id="account-push-status" role="status" aria-live="polite">Powiadomienia na telefonie są wyłączone.</small></div><small>Włącz Push, aby otrzymywać wybrane powiadomienia również po zamknięciu albumu.</small></div>' +
                '<p class="account-settings-status" role="status" aria-live="polite"></p>' +
                '<footer class="account-settings-footer"><button type="button" class="account-settings-cancel">ANULUJ</button><button type="submit" class="account-settings-save">ZAPISZ ZMIANY</button></footer>' +
              '</form></section>';
        document.body.appendChild(modal);
        form = modal.querySelector(".account-settings-form");
        modal.querySelector(".account-settings-close").addEventListener("click", closeSettings);
        modal.querySelector(".account-settings-cancel").addEventListener("click", closeSettings);
        modal.addEventListener("click", event => { if (event.target === modal) closeSettings(); });
        document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeSettings(); });
        modal.querySelector("#account-avatar-file").addEventListener("change", handleAvatarSelection);
        form.addEventListener("submit", saveSettings);
        modal.querySelector("#account-push-toggle").addEventListener("click", togglePushSubscription);
        populateCountries();
    }

    function countryName(code) {
        if (typeof window.getGlobalCountryName === "function") return window.getGlobalCountryName(code);
        try { return new Intl.DisplayNames(["pl"], { type: "region" }).of(code) || code; } catch (error) { return code; }
    }
    function countryLabel(code) {
        if (typeof window.getGlobalCountryLabel === "function") return window.getGlobalCountryLabel(code);
        return code + " — " + countryName(code);
    }
    function populateCountries() {
        const select = modal.querySelector("#account-settings-country");
        const codes = typeof GLOBAL_COUNTRY_CODES !== "undefined" ? GLOBAL_COUNTRY_CODES.slice() : ["PL", "DE", "FR", "NL", "GB"];
        codes.sort((a, b) => countryName(a).localeCompare(countryName(b), "pl"));
        codes.forEach(code => {
            const option = document.createElement("option");
            option.value = code;
            option.textContent = countryLabel(code);
            select.appendChild(option);
        });
    }
    function setStatus(message, state) {
        const status = modal.querySelector(".account-settings-status");
        status.textContent = message || "";
        status.dataset.state = state || "";
    }
    function publicAvatarUrl(path) {
        return path ? client.storage.from("avatars").getPublicUrl(path).data.publicUrl : "";
    }
    function updateAvatarDisplays(path, homeCountry) {
        const url = publicAvatarUrl(path);
        document.querySelectorAll(".account-identity-row").forEach(row => {
            const image = row.querySelector(".account-avatar-small");
            const placeholder = row.querySelector(".account-avatar-placeholder");
            const country = row.querySelector(".account-home-country");
            if (country) {
                country.textContent = homeCountry && typeof window.getGlobalCountryFlag === "function" ? window.getGlobalCountryFlag(homeCountry) : "";
                country.title = homeCountry ? countryLabel(homeCountry) : "";
                country.hidden = !homeCountry;
            }
            if (url) {
                image.src = url + (url.includes("?") ? "&" : "?") + "v=" + Date.now();
                image.hidden = false;
                placeholder.hidden = true;
            } else {
                image.removeAttribute("src");
                image.hidden = true;
                placeholder.hidden = false;
            }
        });
        if (!modal) return;
        const preview = modal.querySelector(".account-settings-avatar-preview");
        const previewPlaceholder = modal.querySelector(".account-settings-avatar-placeholder");
        if (url) {
            preview.src = url + (url.includes("?") ? "&" : "?") + "v=" + Date.now();
            preview.hidden = false;
            previewPlaceholder.hidden = true;
        } else {
            preview.removeAttribute("src");
            preview.hidden = true;
            previewPlaceholder.hidden = false;
        }
    }


    function base64UrlToUint8Array(value) {
        const padding = "=".repeat((4 - value.length % 4) % 4);
        const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
        const raw = window.atob(base64);
        return Uint8Array.from(raw, character => character.charCodeAt(0));
    }

    async function invokePush(action, extra) {
        const result = await client.functions.invoke("send-push", {
            body: Object.assign({ action: action }, extra || {})
        });
        if (result.error) throw result.error;
        if (result.data && result.data.error) throw new Error(result.data.error);
        return result.data;
    }

    async function refreshPushStatus() {
        const button = modal.querySelector("#account-push-toggle");
        const status = modal.querySelector("#account-push-status");
        pushSubscription = null;
        if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
            button.disabled = true;
            button.textContent = "PUSH NIEDOSTĘPNY";
            status.textContent = "Ta przeglądarka nie obsługuje powiadomień Push. Otwórz album w Chrome lub zainstalowanej aplikacji.";
            return;
        }
        if (Notification.permission === "denied") {
            button.disabled = true;
            button.textContent = "PUSH ZABLOKOWANY";
            status.textContent = "Powiadomienia są zablokowane w ustawieniach przeglądarki. Zmień uprawnienie dla tej strony w ustawieniach telefonu.";
            return;
        }
        try {
            const registration = await navigator.serviceWorker.ready;
            pushSubscription = await registration.pushManager.getSubscription();
            button.disabled = false;
            button.textContent = pushSubscription ? "WYŁĄCZ POWIADOMIENIA PUSH" : "WŁĄCZ POWIADOMIENIA PUSH";
            status.textContent = pushSubscription
                ? "Push jest aktywny na tym urządzeniu."
                : Notification.permission === "granted"
                    ? "Telefon zezwala na powiadomienia. Kliknij, aby aktywować Push."
                    : "Kliknij, aby zezwolić aplikacji na wysyłanie powiadomień.";
        } catch (error) {
            button.disabled = true;
            button.textContent = "PUSH NIEDOSTĘPNY";
            status.textContent = "Nie udało się sprawdzić usługi powiadomień. Odśwież aplikację.";
        }
    }

    async function togglePushSubscription() {
        const button = modal.querySelector("#account-push-toggle");
        button.disabled = true;
        try {
            const registration = await navigator.serviceWorker.ready;
            pushSubscription = await registration.pushManager.getSubscription();
            if (pushSubscription) {
                await invokePush("unsubscribe", { endpoint: pushSubscription.endpoint });
                await pushSubscription.unsubscribe();
                pushSubscription = null;
                setStatus("Powiadomienia Push zostały wyłączone na tym urządzeniu.", "success");
            } else {
                let permission = Notification.permission;
                if (permission !== "granted") permission = await Notification.requestPermission();
                if (permission !== "granted") {
                    throw new Error("Nie przyznano zgody na powiadomienia. Możesz ją zmienić w ustawieniach telefonu.");
                }
                const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: base64UrlToUint8Array(VAPID_PUBLIC_KEY)
                });
                try {
                    await invokePush("subscribe", {
                        subscription: subscription.toJSON(),
                        userAgent: navigator.userAgent
                    });
                } catch (error) {
                    await subscription.unsubscribe();
                    throw error;
                }
                pushSubscription = subscription;
                setStatus("Powiadomienia Push zostały włączone na tym urządzeniu.", "success");
            }
        } catch (error) {
            setStatus("Nie udało się zmienić ustawień Push: " + (error.message || "spróbuj ponownie."), "error");
        } finally {
            await refreshPushStatus();
        }
    }

    async function loadProfile() {
        const sessionResult = await client.auth.getSession();
        activeUser = sessionResult.data && sessionResult.data.session ? sessionResult.data.session.user : null;
        if (!activeUser) throw new Error("Sesja wygasła. Zaloguj się ponownie.");
        const result = await client.from("account_profiles")
            .select("user_id, username, home_country, avatar_path, notify_new_stickers, notify_friend_online")
            .eq("user_id", activeUser.id).maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) throw new Error("Nie znaleziono profilu konta.");
        currentProfile = result.data;
        const savedTheme = activeUser.user_metadata && activeUser.user_metadata.album_theme
            ? activeUser.user_metadata.album_theme
            : (localStorage.getItem(THEME_KEY) || "light");
        modal.querySelector("#account-settings-theme").value = ["light", "dark", "night", "pink", "auto"].includes(savedTheme) ? savedTheme : "light";
        applyAlbumTheme(savedTheme);
        modal.querySelector("#account-settings-username").value = currentProfile.username || "";
        modal.querySelector("#account-settings-country").value = currentProfile.home_country || "";
        modal.querySelector("#account-notify-stickers").checked = currentProfile.notify_new_stickers !== false;
        modal.querySelector("#account-notify-online").checked = currentProfile.notify_friend_online === true;
        updateAvatarDisplays(currentProfile.avatar_path || "", currentProfile.home_country || "");
        selectedAvatarBlob = null;
        await refreshPushStatus();
    }
    async function openSettings() {
        createModal();
        modal.hidden = false;
        document.body.classList.add("account-settings-open");
        setStatus("Wczytywanie ustawień…");
        const save = modal.querySelector(".account-settings-save");
        save.disabled = true;
        try {
            await loadProfile();
            setStatus("");
        } catch (error) {
            setStatus("Nie udało się wczytać profilu: " + (error.message || "spróbuj ponownie."), "error");
        } finally {
            save.disabled = false;
        }
        modal.querySelector("#account-settings-username").focus();
    }
    function closeSettings() {
        if (!modal) return;
        modal.hidden = true;
        document.body.classList.remove("account-settings-open");
        selectedAvatarBlob = null;
    }

    async function resizeAvatar(file) {
        if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Wybierz zdjęcie w formacie JPG, PNG lub WebP.");
        let bitmap;
        try { bitmap = await createImageBitmap(file); } catch (error) { throw new Error("Nie udało się odczytać tego zdjęcia."); }
        const side = Math.min(bitmap.width, bitmap.height);
        const sx = Math.round((bitmap.width - side) / 2);
        const sy = Math.round((bitmap.height - side) / 2);
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        canvas.getContext("2d").drawImage(bitmap, sx, sy, side, side, 0, 0, 256, 256);
        bitmap.close();
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
        if (!blob) throw new Error("Nie udało się przygotować zdjęcia.");
        return blob;
    }
    async function handleAvatarSelection(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        setStatus("Przygotowywanie awatara…");
        try {
            selectedAvatarBlob = await resizeAvatar(file);
            const preview = modal.querySelector(".account-settings-avatar-preview");
            const placeholder = modal.querySelector(".account-settings-avatar-placeholder");
            preview.src = URL.createObjectURL(selectedAvatarBlob);
            preview.hidden = false;
            placeholder.hidden = true;
            setStatus("Awatar gotowy. Zapisz zmiany, aby go opublikować.", "success");
        } catch (error) {
            selectedAvatarBlob = null;
            setStatus(error.message || "Nie udało się przygotować awatara.", "error");
        }
    }

    async function saveSettings(event) {
        event.preventDefault();
        if (!activeUser || !currentProfile) {
            setStatus("Brak aktywnej sesji. Zamknij ustawienia i spróbuj ponownie.", "error");
            return;
        }
        const username = modal.querySelector("#account-settings-username").value.trim();
        const homeCountry = modal.querySelector("#account-settings-country").value || null;
        const notifyStickers = modal.querySelector("#account-notify-stickers").checked;
        const notifyOnline = modal.querySelector("#account-notify-online").checked;
        const selectedTheme = modal.querySelector("#account-settings-theme").value;
        if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) {
            setStatus("Login musi mieć 3–24 znaki: litery bez polskich znaków, cyfry lub podkreślenie.", "error");
            return;
        }
        const save = modal.querySelector(".account-settings-save");
        save.disabled = true;
        save.textContent = "ZAPISYWANIE…";
        setStatus("Zapisywanie profilu…");
        try {
            let avatarPath = currentProfile.avatar_path || null;
            if (selectedAvatarBlob) {
                avatarPath = activeUser.id + "/avatar.webp";
                const upload = await client.storage.from("avatars").upload(avatarPath, selectedAvatarBlob, {
                    upsert: true, contentType: "image/webp", cacheControl: "3600"
                });
                if (upload.error) throw upload.error;
            }
            const update = await client.from("account_profiles").update({
                username, home_country: homeCountry, avatar_path: avatarPath,
                notify_new_stickers: notifyStickers, notify_friend_online: notifyOnline
            }).eq("user_id", activeUser.id).select("user_id").maybeSingle();
            if (update.error) {
                if (update.error.code === "23505") throw new Error("Ten login jest już zajęty. Wybierz inny.");
                throw update.error;
            }
            if (!update.data) throw new Error("Nie udało się zapisać profilu. Odśwież stronę i spróbuj ponownie.");
            currentProfile = { user_id: activeUser.id, username, home_country: homeCountry, avatar_path: avatarPath,
                notify_new_stickers: notifyStickers, notify_friend_online: notifyOnline };
            try {
                const metadataUpdate = await client.auth.updateUser({ data: { username, album_theme: selectedTheme } });
                if (metadataUpdate.error) console.warn("Nie udało się zapisać motywu na koncie:", metadataUpdate.error);
            } catch (metadataError) { console.warn("Nie udało się odświeżyć metadanych konta:", metadataError); }
            applyAlbumTheme(selectedTheme);
            const homeLabel = document.getElementById("cover-auth-user");
            const albumLabel = document.getElementById("album-auth-email");
            if (homeLabel) homeLabel.textContent = "ZALOGOWANO JAKO: " + username;
            if (albumLabel) albumLabel.textContent = "ZALOGOWANO JAKO: " + username;
            updateAvatarDisplays(avatarPath, homeCountry);
            selectedAvatarBlob = null;
            setStatus("Profil został zapisany.", "success");
            window.setTimeout(closeSettings, 650);
        } catch (error) {
            console.error("Błąd zapisywania ustawień konta:", error);
            setStatus(error.message || "Nie udało się zapisać profilu.", "error");
        } finally {
            save.disabled = false;
            save.textContent = "ZAPISZ ZMIANY";
        }
    }

    function initialize() {
        createModal();
        createIdentityRow(document.getElementById("cover-auth-user"), "home");
        createIdentityRow(document.getElementById("album-auth-email"), "album");
        client.auth.getSession().then(result => {
            activeUser = result.data && result.data.session ? result.data.session.user : null;
            if (activeUser) {
                applyAlbumTheme(activeUser.user_metadata && activeUser.user_metadata.album_theme || localStorage.getItem(THEME_KEY) || "light");
                client.from("account_profiles").select("avatar_path, home_country").eq("user_id", activeUser.id).maybeSingle()
                    .then(profileResult => {
                        if (!profileResult.error && profileResult.data) updateAvatarDisplays(profileResult.data.avatar_path || "", profileResult.data.home_country || "");
                    });
            }
        });
        client.auth.onAuthStateChange((_event, session) => {
            activeUser = session && session.user ? session.user : null;
            if (activeUser) applyAlbumTheme(activeUser.user_metadata && activeUser.user_metadata.album_theme || localStorage.getItem(THEME_KEY) || "light");
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
    else initialize();
})();