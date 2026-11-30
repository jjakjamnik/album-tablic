/* =========================================================
   ALBUM TABLIC — SPOŁECZNOŚĆ 7.0
   Wyszukiwanie kolekcjonerów, zaproszenia i znajomi
   ========================================================= */
(function () {
  "use strict";

  const client = window.albumAuth && window.albumAuth.client;
  const $ = (id) => document.getElementById(id);
  const state = { user: null, profile: null, incoming: [], outgoing: [], friends: [], relations: [], collectionCards: [], collectionPage: 1, collectionCountry: "ALL", collectionStars: "", onlineIds: new Set(), presenceChannel: null, friendPresenceKeys: new Map() };

  function setStatus(message, type) {
    const node = $("community-status");
    if (!node) return;
    node.textContent = message || "";
    node.className = "status" + (type ? " " + type : "");
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function button(label, className, handler) {
    const node = element("button", "action " + (className || ""), label);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  function showEmpty(container, message) {
    container.replaceChildren(element("div", "empty", message));
  }

  async function loadConnections() {
    const uid = state.user.id;
    const [incoming, outgoing, accepted] = await Promise.all([
      client.from("friend_connections").select("id,requester_id,recipient_id,status,created_at").eq("recipient_id", uid).eq("status", "pending").order("created_at", { ascending: false }),
      client.from("friend_connections").select("id,requester_id,recipient_id,status,created_at").eq("requester_id", uid).eq("status", "pending").order("created_at", { ascending: false }),
      client.from("friend_connections").select("id,requester_id,recipient_id,status,created_at").or("requester_id.eq." + uid + ",recipient_id.eq." + uid).eq("status", "accepted").order("created_at", { ascending: false })
    ]);
    const failure = incoming.error || outgoing.error || accepted.error;
    if (failure) throw failure;

    state.incoming = incoming.data || [];
    state.outgoing = outgoing.data || [];
    state.friends = accepted.data || [];
    state.relations = [...state.incoming, ...state.outgoing, ...state.friends];

    const ids = [...new Set(state.relations.map((row) =>
      row.requester_id === uid ? row.recipient_id : row.requester_id
    ))];
    let profiles = [];
    if (ids.length) {
      const result = await client.from("account_profiles").select("user_id,username,avatar_path").in("user_id", ids);
      if (result.error) throw result.error;
      profiles = result.data || [];
    }
    state.profileMap = new Map(profiles.map((profile) => [profile.user_id, profile]));
    renderConnections();
  }

  function otherUserId(row) {
    return row.requester_id === state.user.id ? row.recipient_id : row.requester_id;
  }

  function profileName(userId) {
    const profile = state.profileMap && state.profileMap.get(userId);
    return profile ? profile.username : "Nieznany kolekcjoner";
  }

  function makeUserRow(username, detail, actions, userId) {
    const row = element("div", "row");
    if (userId) row.dataset.friendId = userId;
    const avatar = element("div", "mini", "👤");
    const profile = userId && state.profileMap ? state.profileMap.get(userId) : null;
    if (profile && profile.avatar_path) {
      const avatarUrl = client.storage.from("avatars").getPublicUrl(profile.avatar_path).data.publicUrl;
      if (avatarUrl) {
        avatar.textContent = "";
        avatar.classList.add("mini-has-avatar");
        const image = element("img");
        image.src = avatarUrl + (avatarUrl.includes("?") ? "&" : "?") + "v=" + Date.now();
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => { avatar.replaceChildren(); avatar.textContent = "👤"; avatar.classList.remove("mini-has-avatar"); };
        avatar.append(image);
      }
    }
    row.append(avatar);
    const text = element("div", "rowtext");
    const nameLine = element("div", "friend-name-line");
    if (userId) {
      const dot = element("span", "friend-online-indicator");
      const isOnline = state.onlineIds.has(userId);
      dot.classList.toggle("offline", !isOnline);
      dot.title = isOnline ? "Online" : "Offline";
      dot.setAttribute("aria-label", dot.title);
      nameLine.append(dot);
    }
    nameLine.append(element("b", "", username));
    text.append(nameLine);
    if (detail) text.append(element("small", "", detail));
    row.append(text);
    if (actions) row.append(actions);
    return row;
  }

  function renderConnections() {
    const incoming = $("incoming-list");
    const outgoing = $("outgoing-list");
    const friends = $("friends-list");
    incoming.replaceChildren();
    outgoing.replaceChildren();
    friends.replaceChildren();

    $("my-friend-count").textContent = String(state.friends.length);

    if (!state.incoming.length) showEmpty(incoming, "Nie masz nowych zaproszeń.");
    state.incoming.forEach((request) => {
      const actions = element("div", "row-actions");
      actions.append(button("AKCEPTUJ", "", () => acceptRequest(request)));
      actions.append(button("ODRZUĆ", "danger", () => removeConnection(request, "Zaproszenie odrzucone.")));
      incoming.append(makeUserRow(profileName(request.requester_id), "Wysłano zaproszenie do znajomych.", actions, request.requester_id));
    });

    if (!state.outgoing.length) showEmpty(outgoing, "Nie wysłałeś żadnych zaproszeń.");
    state.outgoing.forEach((request) => {
      const actions = element("div", "row-actions");
      actions.append(button("ANULUJ", "secondary", () => removeConnection(request, "Zaproszenie anulowane.")));
      outgoing.append(makeUserRow(profileName(request.recipient_id), "Oczekuje na odpowiedź.", actions, request.recipient_id));
    });

    if (!state.friends.length) showEmpty(friends, "Lista znajomych jest jeszcze pusta.");
    state.friends.forEach((friendship) => {
      const friendId = otherUserId(friendship);
      const actions = element("div", "row-actions");
      actions.append(button("ALBUM", "", () => viewFriendCollection(friendId)));
      actions.append(button("WIADOMOŚĆ / CZAT", "secondary", () => { window.location.href = "../messages/index.html?friend=" + encodeURIComponent(friendId); }));
      actions.append(button("USUŃ", "danger", () => removeConnection(friendship, "Znajomy został usunięty.")));
      friends.append(makeUserRow(profileName(friendId), "Zaakceptowany znajomy.", actions, friendId));
    });
  }

  async function refreshOwnStats() {
    const [profile, count] = await Promise.all([
      client.from("account_profiles").select("username,avatar_path").eq("user_id", state.user.id).maybeSingle(),
      client.from("stickers").select("id", { count: "exact", head: true }).eq("user_id", state.user.id)
    ]);
    if (profile.error) throw profile.error;
    if (count.error) throw count.error;
    state.profile = profile.data;
    $("my-username").textContent = profile.data ? profile.data.username : "Kolekcjoner";
    const ownAvatar = document.querySelector(".profile .avatar");
    if (ownAvatar) {
      ownAvatar.replaceChildren();
      if (profile.data && profile.data.avatar_path) {
        const avatarUrl = client.storage.from("avatars").getPublicUrl(profile.data.avatar_path).data.publicUrl;
        if (avatarUrl) {
          const image = element("img");
          image.src = avatarUrl + (avatarUrl.includes("?") ? "&" : "?") + "v=" + Date.now();
          image.alt = "Awatar profilu";
          image.onerror = () => { ownAvatar.replaceChildren(); ownAvatar.textContent = "👤"; };
          ownAvatar.append(image);
        } else {
          ownAvatar.textContent = "👤";
        }
      } else {
        ownAvatar.textContent = "👤";
      }
    }
    $("my-card-count").textContent = String(count.count || 0);
  }

  async function searchCollectors(term) {
    const results = $("friend-search-results");
    results.replaceChildren();
    if (term.length < 3) {
      showEmpty(results, "Wpisz co najmniej 3 znaki.");
      return;
    }

    $("friend-search-button").disabled = true;
    setStatus("Szukam kolekcjonerów…");
    const result = await client.from("account_profiles")
      .select("user_id,username,avatar_path")
      .ilike("username", "%" + term.replace(/[\\%_]/g, "\\$&") + "%")
      .neq("user_id", state.user.id)
      .order("username")
      .limit(15);
    $("friend-search-button").disabled = false;

    if (result.error) {
      setStatus("Nie udało się wyszukać użytkowników: " + result.error.message, "error");
      return;
    }
    if (!result.data.length) {
      showEmpty(results, "Nie znaleziono kolekcjonera o takim nicku.");
      setStatus("");
      return;
    }

    result.data.forEach((profile) => {
      if (!state.profileMap) state.profileMap = new Map();
      state.profileMap.set(profile.user_id, profile);
      const relation = state.relations.find((row) =>
        row.requester_id === profile.user_id || row.recipient_id === profile.user_id
      );
      const actions = element("div", "row-actions");
      let detail = "Kolekcjoner Albumu Tablic";
      if (!relation) {
        actions.append(button("DODAJ", "", () => sendRequest(profile)));
      } else if (relation.status === "accepted") {
        detail = "Jesteście już znajomymi.";
        actions.append(button("ALBUM", "", () => viewFriendCollection(profile.user_id)));
      } else if (relation.requester_id === state.user.id) {
        detail = "Zaproszenie już wysłane.";
      } else {
        detail = "Ta osoba wysłała Ci zaproszenie.";
        actions.append(button("AKCEPTUJ", "", () => acceptRequest(relation)));
        actions.append(button("ODRZUĆ", "danger", () => removeConnection(relation, "Zaproszenie odrzucone.")));
      }
      results.append(makeUserRow(profile.username, detail, actions, profile.user_id));
    });
    setStatus("Znaleziono: " + result.data.length + ".", "success");
  }

  async function sendRequest(profile) {
    setStatus("Wysyłam zaproszenie…");
    const result = await client.from("friend_connections").insert({
      requester_id: state.user.id,
      recipient_id: profile.user_id,
      status: "pending"
    });
    if (result.error) {
      const duplicate = result.error.code === "23505";
      setStatus(duplicate ? "Zaproszenie lub znajomość już istnieje." : "Nie udało się wysłać zaproszenia: " + result.error.message, "error");
      return;
    }
    setStatus("Wysłano zaproszenie do użytkownika " + profile.username + ".", "success");
    await loadConnections();
    await searchCollectors($("friend-search-input").value.trim());
  }

  async function acceptRequest(request) {
    setStatus("Akceptuję zaproszenie…");
    const result = await client.from("friend_connections")
      .update({ status: "accepted" })
      .eq("id", request.id)
      .eq("recipient_id", state.user.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();
    if (result.error || !result.data) {
      setStatus("Nie udało się zaakceptować zaproszenia. Odśwież stronę i spróbuj ponownie.", "error");
      return;
    }
    setStatus("Zaproszenie zaakceptowane. Jesteście znajomymi!", "success");
    await loadConnections();
    if ($("friend-search-input").value.trim()) await searchCollectors($("friend-search-input").value.trim());
  }

  async function removeConnection(connection, successMessage) {
    if (!window.confirm("Na pewno chcesz wykonać tę operację?")) return;
    setStatus("Aktualizuję listę znajomych…");
    const result = await client.from("friend_connections").delete().eq("id", connection.id);
    if (result.error) {
      setStatus("Nie udało się wykonać operacji: " + result.error.message, "error");
      return;
    }
    setStatus(successMessage, "success");
    $("friend-collection-panel").hidden = true;
    await loadConnections();
    if ($("friend-search-input").value.trim()) await searchCollectors($("friend-search-input").value.trim());
  }

  function createFriendStickerCard(card, cardNumber) {
    const article = element("article", "sticker");
    const starsValue = Math.max(0, Math.min(5, Number(card.stars) || 0));

    if (card.owner === "special") {
      article.classList.add("sticker-gold");
    } else if (card.owner === "guest") {
      article.classList.add("sticker-purple");
    } else {
      article.classList.add(
        starsValue <= 1 ? "sticker-brown" :
        starsValue === 2 ? "sticker-blue" :
        starsValue === 3 ? "sticker-green" :
        starsValue === 4 ? "sticker-red" : "sticker-black"
      );
    }

    const header = element("div", "sticker-header");
    header.append(element("div", "sticker-collection-name", String(cardNumber).padStart(3, "0")));
    header.append(element("div", "sticker-country-code", String(card.country || "").toUpperCase()));
    const edition = element("div", "sticker-edition",
      card.owner === "special" ? "VIP EDITION" :
      card.owner === "guest" ? (card.gift_from ? "PREZENT OD: " + card.gift_from : "KARTA GOŚCINNA") :
      "COLLECTOR EDITION");

    const plate = element("div", "plate plate-" + String(card.country || "").toLowerCase());
    plate.append(element("div", "plate-country", String(card.country || "").toUpperCase()));
    const plateNumber = element("div", "plate-number", card.plate || "—");
    plate.append(plateNumber);
    if (String(card.country || "").toUpperCase() === "FR" && card.department) {
      plate.append(element("div", "plate-department", card.department));
    }

    // Długie numery automatycznie zmniejszają krój, zamiast być obcinane.
    const plateLength = String(card.plate || "").length;
    if (plateLength > 8) {
      plateNumber.style.setProperty(
        "font-size",
        Math.max(8, 13 - (plateLength - 8) * 0.8) + "px",
        "important"
      );
      plateNumber.style.setProperty("letter-spacing", "0.1px", "important");
      plateNumber.style.setProperty("padding-left", "2px", "important");
      plateNumber.style.setProperty("padding-right", "2px", "important");
    }

    const originSection = element("div", "sticker-origin-section");
    originSection.append(element("div", "sticker-section-label", "MIEJSCE POCHODZENIA"));
    originSection.append(element("div", "plate-origin", card.origin || "—"));

    const meta = element("div", "sticker-meta");
    const found = element("div", "sticker-location");
    found.append(element("span", "sticker-meta-label", "ZNALEZIONA W"));
    found.append(element("strong", "sticker-meta-value",
      [card.location, card.location_country].filter(Boolean).join(", ") || "—"));
    const distance = element("div", "sticker-distance");
    distance.append(element("span", "sticker-meta-label", "ODLEGŁOŚĆ"));
    distance.append(element("strong", "sticker-meta-value",
      typeof card.kilometers === "number" && Number.isFinite(card.kilometers)
        ? Number(card.kilometers).toLocaleString("pl-PL") + " km" : "—"));
    meta.append(found, distance);

    const stars = element("div", "sticker-stars",
      card.owner === "special" ? "★★★★★" :
      card.owner === "guest" ? "❤️❤️❤️❤️❤️" :
      starsValue ? "★".repeat(starsValue) : "—");

    article.append(header, edition, plate, originSection, meta, stars);
    return article;
  }

  const countryNames = {
    AL:"Albania", AD:"Andora", AM:"Armenia", AT:"Austria", AZ:"Azerbejdżan",
    BE:"Belgia", BY:"Białoruś", BA:"Bośnia i Hercegowina", BG:"Bułgaria",
    HR:"Chorwacja", ME:"Czarnogóra", CY:"Cypr", CZ:"Czechy", DK:"Dania",
    EE:"Estonia", FI:"Finlandia", FR:"Francja", GR:"Grecja", GE:"Gruzja",
    ES:"Hiszpania", NL:"Holandia", IE:"Irlandia", IS:"Islandia", KZ:"Kazachstan",
    XK:"Kosowo", LI:"Liechtenstein", LT:"Litwa", LU:"Luksemburg", LV:"Łotwa",
    MK:"Macedonia Północna", MT:"Malta", MD:"Mołdawia", MC:"Monako",
    DE:"Niemcy", NO:"Norwegia", PL:"Polska", PT:"Portugalia", RU:"Rosja",
    RO:"Rumunia", SM:"San Marino", RS:"Serbia", SK:"Słowacja", SI:"Słowenia",
    CH:"Szwajcaria", SE:"Szwecja", TR:"Turcja", UA:"Ukraina", VA:"Watykan",
    HU:"Węgry", GB:"Wielka Brytania", IT:"Włochy", UZ:"Uzbekistan"
  };

  const friendMobileQuery = window.matchMedia("(max-width: 750px), (pointer: coarse)");

  function friendPageSize() {
    return friendMobileQuery.matches ? 20 : 30;
  }

  function getFilteredFriendCards() {
    return state.collectionCards.filter(card => {
      const owner = String(card.owner || "").toLowerCase();
      const country = String(card.country || "").toUpperCase();
      if (state.collectionCountry === "GUEST" && owner !== "guest") return false;
      if (state.collectionCountry === "VIP" && owner !== "special") return false;
      if (state.collectionCountry !== "ALL" && state.collectionCountry !== "GUEST" &&
          state.collectionCountry !== "VIP" &&
          (owner === "guest" || owner === "special" || country !== state.collectionCountry)) return false;
      if (state.collectionStars) {
        if (owner === "guest" || owner === "special") return false;
        if (String(Number(card.stars) || 0) !== state.collectionStars) return false;
      }
      return true;
    });
  }

  function renderFriendPagination(navId, totalPages, total, pageSize) {
    const nav = $(navId);
    if (!nav) return;
    nav.replaceChildren();
    if (totalPages <= 1) { nav.hidden = true; return; }
    nav.hidden = false;
    const start = (state.collectionPage - 1) * pageSize + 1;
    const end = Math.min(state.collectionPage * pageSize, total);
    const previous = button("← POPRZEDNIA", "secondary", () => {
      state.collectionPage--;
      renderFriendCollection();
    });
    previous.disabled = state.collectionPage === 1;
    const status = element("span", "friend-page-status",
      "STRONA " + state.collectionPage + " / " + totalPages + " · " + start + "–" + end + " Z " + total);
    const next = button("NASTĘPNA →", "secondary", () => {
      state.collectionPage++;
      renderFriendCollection();
    });
    next.disabled = state.collectionPage === totalPages;
    nav.append(previous, status, next);
  }

  function renderFriendCollection() {
    const list = $("friend-collection-list");
    const filtered = getFilteredFriendCards();
    const pageSize = friendPageSize();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    state.collectionPage = Math.max(1, Math.min(state.collectionPage, totalPages));
    const start = (state.collectionPage - 1) * pageSize;
    list.replaceChildren();
    if (!total) {
      showEmpty(list, "Nie znaleziono kart dla wybranych filtrów.");
    } else {
      filtered.slice(start, start + pageSize).forEach((card, index) => {
        list.append(createFriendStickerCard(card, start + index + 1));
      });
    }
    $("friend-page-info").textContent = total
      ? "Znaleziono: " + total + " kart · Wyświetlane " + (start + 1) + "–" +
        Math.min(start + pageSize, total) + " · " + pageSize + " na stronę"
      : "Znaleziono: 0 kart";
    renderFriendPagination("friend-pagination-top", totalPages, total, pageSize);
    renderFriendPagination("friend-pagination-bottom", totalPages, total, pageSize);
  }

  function populateFriendFilters(cards) {
    const countrySelect = $("friend-country-filter");
    const starsSelect = $("friend-stars-filter");
    const currentCountry = state.collectionCountry;
    const codes = [...new Set(cards
      .filter(card => card.owner !== "guest" && card.owner !== "special")
      .map(card => String(card.country || "").toUpperCase()).filter(Boolean))]
      .sort((a, b) => (countryNames[a] || a).localeCompare(countryNames[b] || b, "pl"));
    countrySelect.replaceChildren();
    countrySelect.append(new Option("Wszystkie kraje (" + cards.length + ")", "ALL"));
    codes.forEach(code => {
      const count = cards.filter(card => card.owner !== "guest" && card.owner !== "special" &&
        String(card.country || "").toUpperCase() === code).length;
      countrySelect.append(new Option((countryNames[code] || code) + " (" + count + ")", code));
    });
    const guestCount = cards.filter(card => card.owner === "guest").length;
    const vipCount = cards.filter(card => card.owner === "special").length;
    countrySelect.append(new Option("GUEST (" + guestCount + ")", "GUEST"));
    countrySelect.append(new Option("VIP (" + vipCount + ")", "VIP"));
    countrySelect.value = [...countrySelect.options].some(option => option.value === currentCountry)
      ? currentCountry : "ALL";
    state.collectionCountry = countrySelect.value;

    starsSelect.replaceChildren();
    starsSelect.append(new Option("Wszystkie", ""));
    for (let stars = 1; stars <= 5; stars++) {
      const count = cards.filter(card => card.owner !== "guest" && card.owner !== "special" &&
        Number(card.stars) === stars).length;
      starsSelect.append(new Option("★".repeat(stars) + " (" + count + ")", String(stars)));
    }
    starsSelect.value = state.collectionStars;
    starsSelect.disabled = state.collectionCountry === "GUEST" || state.collectionCountry === "VIP";
    if (starsSelect.disabled) { starsSelect.value = ""; state.collectionStars = ""; }
  }

  async function viewFriendCollection(friendId) {
    const panel = $("friend-collection-panel");
    const list = $("friend-collection-list");
    $("friend-collection-title").textContent = "ALBUM: " + profileName(friendId);
    $("friend-flag-count").textContent = "—";
    $("friend-country-count").textContent = "—";
    list.className = "sticker-grid friend-sticker-grid";
    list.replaceChildren(element("div", "empty", "Ładowanie kolekcji…"));
    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });

    const columns = "id,country,plate,origin,department,location,location_country,stars,date,kilometers,owner,gift_from";
    const cards = [];
    let from = 0;
    const batchSize = 1000;
    while (true) {
      const result = await client.from("stickers")
        .select(columns)
        .eq("user_id", friendId)
        .order("country")
        .order("plate")
        .order("id")
        .range(from, from + batchSize - 1);
      if (result.error) {
        showEmpty(list, "Nie udało się otworzyć albumu: " + result.error.message);
        return;
      }
      cards.push(...(result.data || []));
      if (!result.data || result.data.length < batchSize) break;
      from += batchSize;
    }

    state.collectionCards = cards;
    const ordinaryCards = cards.filter(card => card.owner !== "guest" && card.owner !== "special");
    const uniqueCountries = new Set(ordinaryCards.map(card => String(card.country || "").toUpperCase()).filter(Boolean));
    $("friend-flag-count").textContent = String(cards.length);
    $("friend-country-count").textContent = String(uniqueCountries.size);
    state.collectionPage = 1;
    state.collectionCountry = "ALL";
    state.collectionStars = "";
    populateFriendFilters(cards);
    renderFriendCollection();
  }


  async function startFriendPresence() {
    try {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(state.user.id));
      const ownKey = Array.from(new Uint8Array(digest)).map(value => value.toString(16).padStart(2, "0")).join("");
      const friendIds = [...new Set(state.friends.map(otherUserId))];
      state.friendPresenceKeys.clear();
      await Promise.all(friendIds.map(async id => {
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id));
        state.friendPresenceKeys.set(Array.from(new Uint8Array(hash)).map(value => value.toString(16).padStart(2, "0")).join(""), id);
      }));
      if (state.presenceChannel) await client.removeChannel(state.presenceChannel);
      const channel = client.channel("album-tablic-community-online", { config: { presence: { key: ownKey } } });
      state.presenceChannel = channel;
      const refresh = () => {
        const onlineKeys = new Set();
        Object.values(channel.presenceState()).flat().forEach(entry => {
          if (entry && entry.userKey) onlineKeys.add(entry.userKey);
        });
        state.onlineIds = new Set([...onlineKeys].map(key => state.friendPresenceKeys.get(key)).filter(Boolean));
        document.querySelectorAll(".friend-online-indicator").forEach(dot => {
          const userId = dot.closest(".row")?.dataset.friendId;
          const isOnline = Boolean(userId && state.onlineIds.has(userId));
          dot.classList.toggle("offline", !isOnline);
          dot.title = isOnline ? "Online" : "Offline";
          dot.setAttribute("aria-label", dot.title);
        });
      };
      channel.on("presence", { event: "sync" }, refresh);
      channel.subscribe(status => { if (status === "SUBSCRIBED") refresh(); });
    } catch (error) {
      console.warn("Nie udało się pobrać statusów znajomych:", error);
    }
  }

  async function initialize() {
    if (!client) {
      setStatus("Nie udało się uruchomić połączenia z kontem.", "error");
      return;
    }
    const auth = await client.auth.getUser();
    if (auth.error || !auth.data.user) {
      window.location.replace("../index.html?auth=required");
      return;
    }
    state.user = auth.data.user;

    try {
      await Promise.all([refreshOwnStats(), loadConnections()]);
      await startFriendPresence();
    } catch (error) {
      setStatus("Nie udało się wczytać społeczności: " + (error.message || "błąd połączenia."), "error");
    }

    $("friend-search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      searchCollectors($("friend-search-input").value.trim());
    });
    $("friend-country-filter").addEventListener("change", () => { state.collectionCountry = $("friend-country-filter").value; state.collectionPage = 1; const stars = $("friend-stars-filter"); stars.disabled = state.collectionCountry === "GUEST" || state.collectionCountry === "VIP"; if (stars.disabled) { stars.value = ""; state.collectionStars = ""; } renderFriendCollection(); });
    $("friend-stars-filter").addEventListener("change", () => { state.collectionStars = $("friend-stars-filter").value; state.collectionPage = 1; renderFriendCollection(); });
    const refreshFriendPageSize = () => { if (!$("friend-collection-panel").hidden) { state.collectionPage = 1; renderFriendCollection(); } };
    if (typeof friendMobileQuery.addEventListener === "function") friendMobileQuery.addEventListener("change", refreshFriendPageSize);
    else if (typeof friendMobileQuery.addListener === "function") friendMobileQuery.addListener(refreshFriendPageSize);
    window.addEventListener("resize", refreshFriendPageSize, { passive: true });
    $("close-friend-collection").addEventListener("click", () => {
      $("friend-collection-panel").hidden = true;
    });
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
