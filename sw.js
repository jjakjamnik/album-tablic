/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   SERVICE WORKER — PWA
   WERSJA 5.0
   ========================================================= */

const CACHE_NAME = "album-tablic-v16.81-faq-refresh-egypt-guest-test";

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
    "./js/shared/sound-manager.js?v=1.0",
    "./css/components/sound-widget.css?v=1.0",
    "./css/pages/launch-screen.css?v=1.0",
    "./icons/app-icon.svg",
    "./css/base/style.css",
    "./css/pages/index.css",
    "./css/components/paper.css",
    "./css/components/stickers.css",
    "./css/plates/plates.css",
    "./css/plates/plates-redesign-v2.css",
    "./css/plates/plate-system.css",
    "./assets/plates/eu-stars.svg",
    "./assets/plates/pl-mark.svg",
    "./css/pages/album.css",
    "./css/components/account-settings.css",
    "./css/base/theme-global.css",
    "./css/base/theme-system.css?v=1.1",
  "./css/base/album-design-system.css?v=0.2",
    "./css/pages/help.css",
    "./css/pages/friends.css",
    "./css/pages/messages.css",
    "./css/pages/scan.css",
    "./js/album/album-country-lookup.js",
    "./js/shared/global-countries.js",
    "./js/album/album-search.js",
    "./js/album/album-storage.js",
    "./js/album/album-rarity.js",
    "./js/album/album-editing.js",
    "./js/album/album-collection.js",
    "./js/album/script.js",
    "./js/album/album-form.js",
    "./js/album/album-historical-cards.js",
    "./js/album/album-form-controller.js",
    "./js/album/album-private-photos.js",
    "./js/plate-system/registry.js",
    "./js/plate-system/countries/eg/plate.js",
    "./js/plate-system/countries/al/plate.js",
    "./js/plate-system/countries/ad/plate.js",
    "./js/plate-system/countries/am/plate.js",
    "./js/plate-system/countries/at/plate.js",
    "./js/plate-system/countries/az/plate.js",
    "./js/plate-system/countries/be/plate.js",
    "./js/plate-system/countries/by/plate.js",
    "./js/plate-system/countries/ba/plate.js",
    "./js/plate-system/countries/bg/plate.js",
    "./js/plate-system/countries/hr/plate.js",
    "./js/plate-system/countries/me/plate.js",
    "./js/plate-system/countries/cy/plate.js",
    "./js/plate-system/countries/cz/plate.js",
    "./js/plate-system/countries/dk/plate.js",
    "./js/plate-system/countries/ee/plate.js",
    "./js/plate-system/countries/fi/plate.js",
    "./js/plate-system/countries/fr/plate.js",
    "./js/plate-system/countries/gr/plate.js",
    "./js/plate-system/countries/ge/plate.js",
    "./js/plate-system/countries/es/plate.js",
    "./js/plate-system/countries/nl/plate.js",
    "./js/plate-system/countries/ie/plate.js",
    "./js/plate-system/countries/is/plate.js",
    "./js/plate-system/countries/kz/plate.js",
    "./js/plate-system/countries/xk/plate.js",
    "./js/plate-system/countries/li/plate.js",
    "./js/plate-system/countries/lt/plate.js",
    "./js/plate-system/countries/lu/plate.js",
    "./js/plate-system/countries/lv/plate.js",
    "./js/plate-system/countries/mk/plate.js",
    "./js/plate-system/countries/mt/plate.js",
    "./js/plate-system/countries/md/plate.js",
    "./js/plate-system/countries/mc/plate.js",
    "./js/plate-system/countries/de/plate.js",
    "./js/plate-system/countries/no/plate.js",
    "./js/plate-system/countries/pl/plate.js",
    "./js/plate-system/countries/pt/plate.js",
    "./js/plate-system/countries/ru/plate.js",
    "./js/plate-system/countries/ro/plate.js",
    "./js/plate-system/countries/sm/plate.js",
    "./js/plate-system/countries/rs/plate.js",
    "./js/plate-system/countries/sk/plate.js",
    "./js/plate-system/countries/si/plate.js",
    "./js/plate-system/countries/ch/plate.js",
    "./js/plate-system/countries/se/plate.js",
    "./js/plate-system/countries/tr/plate.js",
    "./js/plate-system/countries/ua/plate.js",
    "./js/plate-system/countries/va/plate.js",
    "./js/plate-system/countries/hu/plate.js",
    "./js/plate-system/countries/gb/plate.js",
    "./js/plate-system/countries/it/plate.js",
    "./js/plate-system/countries/uz/plate.js",
    "./js/plate-system/countries/ua/plate.js",
    "./js/plate-system/countries/hu/plate.js",
    "./js/plate-system/countries/mt/plate.js",
    "./js/plate-system/countries/md/plate.js",
    "./js/plate-system/countries/uz/plate.js",
    "./js/plate-system/countries/no/plate.js",
    "./js/plate-system/countries/gb/plate.js",
    "./js/plate-system/countries/ch/plate.js",
    "./js/plate-system/countries/tr/plate.js",
    "./js/plate-system/countries/fr/plate.js",
    "./js/plate-system/countries/it/plate.js",
    "./js/plate-system/renderer.js",
    "./js/album/album-cards.js",
    "./js/album/album-stats.js",
    "./js/album/album-navigation.js",
    "./js/album/album-renderer.js",
    "./js/core/auth.js",
    "./js/account/account-settings.js",
    "./js/core/theme.js",
    "./js/scanner/plate-scanner.js",
    "./js/community/community-data.js",
    "./js/community/friends.js",
    "./js/album/paper.js",
    "./js/services/distance.js",
    "./js/country-data/austria.js",
    "./js/country-data/bialorus.js",
    "./js/country-data/czechy.js",
    "./js/country-data/francja.js",
    "./js/country-data/irlandia.js",
    "./js/country-data/polska.js",
    "./js/country-data/niemcy.js",
    "./js/country-data/slowacja.js",
    "./js/country-data/rumunia.js",
    "./js/country-data/szwajcaria.js",
    "./js/country-data/turcja.js?v=20261126",
    "./js/country-data/ukraina.js",
    "./js/country-data/uzbekistan.js",
    "./js/country-data/wielkabrytania.js",
    "./js/country-data/bulgaria.js",
    "./js/country-data/chorwacja.js",
    "./js/country-data/serbia.js",
    "./js/country-data/slowenia.js",
    "./js/country-data/czarnogora.js",
    "./js/country-data/grecja.js",
    "./icons/app-icon.jpg",
    "./icons/notification-book.png"
];

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL_FILES)));
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(cacheNames => Promise.all(
        cacheNames.filter(name => name.startsWith("album-tablic-") && name !== CACHE_NAME).map(name => caches.delete(name))
    )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;
    const requestUrl = new URL(request.url);
    if (requestUrl.origin !== self.location.origin) return;
    event.respondWith((async () => {
        try {
            const networkResponse = await fetch(request);
            if (networkResponse && networkResponse.ok) {
                const cache = await caches.open(CACHE_NAME);
                await cache.put(request, networkResponse.clone());
            }
            return networkResponse;
        } catch (error) {
            const cachedResponse = await caches.match(request);
            if (cachedResponse) return cachedResponse;
            if (request.mode === "navigate") {
                const startPage = await caches.match("./index.html");
                if (startPage) return startPage;
            }
            return new Response("Brak połączenia z internetem. Otwórz album ponownie, gdy sieć będzie dostępna.", {
                status: 503, statusText: "Offline", headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        }
    })());
});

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
        badge: new URL(payload.badge || "./icons/notification-book.png", scope).href,
        tag: payload.tag || "album-tablic-notification",
        renotify: false,
        data: { url: payload.url || "./friends/index.html" }
    };
    event.waitUntil(self.registration.showNotification(payload.title || "Album Tablic", options));
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    const targetUrl = new URL(
        event.notification.data && event.notification.data.url ? event.notification.data.url : "./friends/index.html",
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