(function () {
  "use strict";
  var key = "albumTablicTheme";
  var supportedThemes = ["light", "dark", "night", "pink", "auto"];

  function resolve(value) {
    var selected = supportedThemes.indexOf(value) >= 0 ? value : "light";
    var effective = selected;
    if (selected === "auto") effective = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.albumTheme = effective;
    if (document.body) document.body.dataset.albumTheme = effective;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", effective === "light" ? "#eee6d6" : effective === "night" ? "#14243a" : effective === "pink" ? "#f8dce9" : "#252a30");
    return selected;
  }

  var selected = "light";
  try { selected = localStorage.getItem(key) || "light"; } catch (e) {}
  resolve(selected);

  window.applyAlbumTheme = function (value) {
    selected = supportedThemes.indexOf(value) >= 0 ? value : "light";
    try { localStorage.setItem(key, selected); } catch (e) {}
    resolve(selected);
  };

  if (window.matchMedia) {
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var changed = function () { if (selected === "auto") resolve("auto"); };
    if (media.addEventListener) media.addEventListener("change", changed);
    else if (media.addListener) media.addListener(changed);
  }

  if (window.albumAuth && window.albumAuth.client) {
    window.albumAuth.client.auth.getSession().then(function (result) {
      var user = result.data && result.data.session && result.data.session.user;
      var saved = user && user.user_metadata && user.user_metadata.album_theme;
      if (saved && supportedThemes.indexOf(saved) >= 0) {
        selected = saved;
        try { localStorage.setItem(key, saved); } catch (e) {}
        resolve(saved);
      }
    }).catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (document.body) document.body.dataset.albumTheme = document.documentElement.dataset.albumTheme || "light";
  });
})();
