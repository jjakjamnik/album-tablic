/* =========================================================
   ALBUM TABLIC REJESTRACYJNYCH
   SERVICE WORKER — PWA
   WERSJA 5.0
   ========================================================= */

const CACHE_NAME = "album-tablic-v11.1-polish-font-v9";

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
    "./css/countries/pl.css",
    "./plates/eu-stars.svg",
    "./plates/pl-mark.svg",
    "./css/album.css",
    "./css/account-settings.css",
    "./css/theme-global.css",
    "./css/help.css",
    "./js/album-country-lookup.js",
    "./js/global-countries.js",
    "./js/album-search.js",
    "./js/album-storage.js",
    "./js/album-rarity.js",
    "./js/album-editing.js",
    "./js/album-collection.js",
    "./js/album-renderer.js",
    "./js/album-form.js",
    "./js/album-form-controller.js",
    "./js/album-private-photos.js",
    "./js/album-cards.js",
    "./js/album-stats.js",
    "./js/album-navigation.js",
    "./js/auth.js",
    "./js/account-settings.js",
    "./js/theme.js",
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
    "./icons/notification-book.png"
];

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL_FILES)));
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(cacheNames => Promise.all(
        cacheNames.filter(name => name.startsWith("album-tablic-") && name !== CACHE_NAME).map(name => caches.delete(name))
    )));
    self.clients.claim();
});
