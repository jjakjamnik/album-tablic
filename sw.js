/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   SERVICE WORKER — PWA
   WERSJA 5.0
   ========================================================= */

const CACHE_NAME = "album-tablic-v7.8-account-settings";

const APP_SHELL_FILES = [
    "./",
    "./index.html",
    "./scan.html",
    "./album.html",
    "./friends/index.html",
    "./manifest.json",

    "./css/style.css",
    "./css/index.css",
    "./css/paper.css",
    "./css/stickers.css",
    "./css/plates.css",
    "./css/album.css",
    "./css/account-settings.css",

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

    "./icons/app-icon.jpg"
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
