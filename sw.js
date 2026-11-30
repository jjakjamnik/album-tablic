/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   SERVICE WORKER — PWA
   WERSJA 5.0
   ========================================================= */

const CACHE_NAME = "album-tablic-v8.0-private-messages";

const APP_SHELL_FILES = [
    "./",
    "./index.html",
    "./help.html",
    "./scan.html",
    "./album.html",
    "./friends/index.html",
    "./messages/index.html",
    "./messages/messages.js",
    "./manifest.json",

    "./css/style.css",
    "./css/index.css",
    "./css/paper.css",
    "./css/stickers.css",
    "./css/plates.css",
    "./css/album.css",
    "./css/account-settings.css",
    "./css/help.css",

    "./js/album-country-lookup.js",
    "./js/global-countries.js",
    "./js/album-search.js",
    "./js/album-storage.js",
    "./js/album-rarity.js",
    "./js/album-editing.js",
    "./js/album-collection.js",
    "./js/script.js",
    "./js/album-form.js",
    "./js/album-form-controller.js",
    "./js/album-private-photos.js",
    "./js/album-cards.js",
    "./js/album-stats.js",
    "./js/album-navigation.js",
    "./js/album-renderer.js",
    "./js/auth.js",
    "./js/account-settings.js",
    "./js/plate-scanner.js",
    "./js/friends.js",
    "./js/paper.js",
    "./js/distance.js",

    "./countries/austria.js",
    "./countries/bialorus.js",
    "./countries/czechy.js",
    "./countries/francja.js",
    "./countries/irlandia.js",
    "./countries/polska.js",
    "./countries/niemcy.js",
    "./countries/slowacja.js",
    "./countries/rumunia.js",
    "./countries/szwajcaria.js",
    "./countries/turcja.js?v=20261126",
    "./countries/ukraina.js",
    "./countries/uzbekistan.js",
    "./countries/wielkabrytania.js",
    "./countries/bulgaria.js",
    "./countries/chorwacja.js",
    "./countries/serbia.js",
    "./countries/slowenia.js",
    "./countries/czarnogora.js",
    "./countries/grecja.js",

    "./icons/app-icon.jpg",
    "./icons/notification-book.svg"
];


/* =========================================================
   INSTALACJA — ZAPIS PODSTAWOWYCH PLIKÓW
   ========================================================= */

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(APP_SHELL_FILES);
        })
    );

    self.skipWaiting();
});


/* =========================================================
   AKTYWACJA — USUNIĘCIE STARYCH WERSJI CACHE
   ========================================================= */

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith("album-tablic-") &&
                        name !== CACHE_NAME
                    )
                    .map(name => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});


/* =========================================================
   SIEĆ I TRYB OFFLINE
   ========================================================= */

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") {
        return;
    }

    const requestUrl = new URL(request.url);

    // Supabase, OSRM i pozostałe usługi zewnętrzne
    // zawsze obsługujemy bezpośrednio przez sieć.
    if (requestUrl.origin !== self.location.origin) {
        return;
    }

    event.respondWith((async () => {
        try {
            // Najpierw próbujemy pobrać aktualny plik.
            const networkResponse = await fetch(request);

            if (networkResponse && networkResponse.ok) {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(request, networkResponse.clone());
            }

            return networkResponse;
        } catch (error) {
            // Brak sieci: korzystamy z zapisanej kopii.
            const cachedResponse = await caches.match(request);

            if (cachedResponse) {
                return cachedResponse;
            }

            // Awaryjnie strona startowa dla nawigacji.
            if (request.mode === "navigate") {
                const startPage = await caches.match("./index.html");

                if (startPage) {
                    return startPage;
                }
            }

            return new Response(
                "Brak połączenia z internetem. Otwórz album ponownie, gdy sieć będzie dostępna.",
                {
                    status: 503,
                    statusText: "Offline",
                    headers: { "Content-Type": "text/plain; charset=utf-8" }
                }
            );
        }
    })());
});


/* =========================================================
   WEB PUSH — POWIADOMIENIA SYSTEMOWE
   ========================================================= */
self.addEventListener("push", event => {
    let payload = {};
    try {
        payload = event.data ? event.data.json() : {};
    } catch (error) {
        payload = { title: "Album Tablic", body: event.data ? event.data.text() : "Masz nowe powiadomienie." };
    }
    const scope = self.registration.scope;
    const options = {
        body: payload.body || "Masz nowe powiadomienie z Albumu Tablic.",
        icon: new URL(payload.icon || "./icons/app-icon.jpg", scope).href,
        badge: new URL(payload.badge || "./icons/notification-book.svg", scope).href,
        tag: payload.tag || "album-tablic-notification",
        renotify: false,
        data: { url: payload.url || "./friends/index.html" }
    };
    event.waitUntil(self.registration.showNotification(payload.title || "Album Tablic", options));
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    const targetUrl = new URL(
        event.notification.data && event.notification.data.url
            ? event.notification.data.url
            : "./friends/index.html",
        self.registration.scope
    ).href;
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const client of windows) {
            if ("focus" in client && new URL(client.url).origin === self.location.origin) {
                await client.navigate(targetUrl);
                return client.focus();
            }
        }
        return self.clients.openWindow(targetUrl);
    })());
});
