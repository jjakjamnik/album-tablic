/* =========================================================
   ALBUM TABLIC — SPOŁECZNOŚĆ 7.0
   Wyszukiwanie kolekcjonerów, zaproszenia i znajomi
   ========================================================= */
(function () {
  "use strict";

  const client = window.albumAuth && window.albumAuth.client;
  const $ = (id) => document.getElementById(id);
  const state = { user: null, profile: null, incoming: [], outgoing: [], friends: [], relations: [], collectionCards: [], collectionPage: 1, collectionCountry: "ALL" };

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
      const result = await client.from("account_profiles").select("user_id,username").in("user_id", ids);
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

  function makeUserRow(username, detail, actions) {
    const row = element("div", "row");
    row.append(element("div", "mini", "👤"));
    const text = element("div", "rowtext");
    text.append(element("b", "", username));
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
      incoming.append(makeUserRow(profileName(request.requester_id), "Wysłano zaproszenie do znajomych.", actions));
    });

    if (!state.outgoing.length) showEmpty(outgoing, "Nie wysłałeś żadnych zaproszeń.");
    state.outgoing.forEach((request) => {
      const actions = element("div", "row-actions");
      actions.append(button("ANULUJ", "secondary", () => removeConnection(request, "Zaproszenie anulowane.")));
      outgoing.append(makeUserRow(profileName(request.recipient_id), "Oczekuje na odpowiedź.", actions));
    });

    if (!state.friends.length) showEmpty(friends, "Lista znajomych jest jeszcze pusta.");
    state.friends.forEach((friendship) => {
      const friendId = otherUserId(friendship);
      const actions = element("div", "row-actions");
      actions.append(button("ALBUM", "", () => viewFriendCollection(friendId)));
      actions.append(button("USUŃ", "danger", () => removeConnection(friendship, "Znajomy został usunięty.")));
      friends.append(makeUserRow(profileName(friendId), "Zaakceptowany znajomy.", actions));
    });
  }

  async function refreshOwnStats() {
    const [profile, count] = await Promise.all([
      client.from("account_profiles").select("username").eq("user_id", state.user.id).maybeSingle(),
      client.from("stickers").select("id", { count: "exact", head: true }).eq("user_id", state.user.id)
    ]);
    if (profile.error) throw profile.error;
    if (count.error) throw count.error;
    state.profile = profile.data;
    $("my-username").textContent = profile.data ? profile.data.username : "Kolekcjoner";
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
      .select("user_id,username")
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
      results.append(makeUserRow(profile.username, detail, actions));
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

  function renderFriendCollection() {
    const list = $("friend-collection-list");
    const select = $("friend-country-filter");
    const info = $("friend-page-info");
    const previous = $("friend-page-previous");
    const next = $("friend-page-next");
    const filtered = state.collectionCountry === "ALL"
      ? state.collectionCards
      : state.collectionCards.filter(card => String(card.country || "").toUpperCase() === state.collectionCountry);
    const perPage = window.matchMedia("(max-width: 700px)").matches ? 20 : 30;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    state.collectionPage = Math.max(1, Math.min(state.collectionPage, totalPages));
    const start = (state.collectionPage - 1) * perPage;
    list.replaceChildren();

    if (!filtered.length) {
      showEmpty(list, state.collectionCountry === "ALL"
        ? "Ten album nie zawiera jeszcze kart."
        : "Ten kraj nie ma jeszcze kart w tej kolekcji.");
    } else {
      filtered.slice(start, start + perPage).forEach((card, index) => {
        list.append(createFriendStickerCard(card, start + index + 1));
      });
    }

    info.textContent = filtered.length
      ? "Karty: " + (start + 1) + "–" + Math.min(start + perPage, filtered.length) +
        " z " + filtered.length + " · strona " + state.collectionPage + " z " + totalPages
      : "0 kart";
    previous.disabled = state.collectionPage <= 1;
    next.disabled = state.collectionPage >= totalPages;
    previous.hidden = totalPages <= 1;
    next.hidden = totalPages <= 1;
  }

  function populateFriendCountryFilter(cards) {
    const select = $("friend-country-filter");
    const current = state.collectionCountry;
    const codes = [...new Set(cards.map(card => String(card.country || "").toUpperCase()).filter(Boolean))]
      .sort((a, b) => (countryNames[a] || a).localeCompare(countryNames[b] || b, "pl"));
    select.replaceChildren();
    select.append(new Option("Wszystkie kraje (" + cards.length + ")", "ALL"));
    codes.forEach(code => {
      const count = cards.filter(card => String(card.country || "").toUpperCase() === code).length;
      select.append(new Option((countryNames[code] || code) + " (" + count + ")", code));
    });
    select.value = codes.includes(current) || current === "ALL" ? current : "ALL";
    state.collectionCountry = select.value;
  }

  async function viewFriendCollection(friendId) {
    const panel = $("friend-collection-panel");
    const list = $("friend-collection-list");
    $("friend-collection-title").textContent = "ALBUM: " + profileName(friendId);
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
    state.collectionPage = 1;
    state.collectionCountry = "ALL";
    populateFriendCountryFilter(cards);
    renderFriendCollection();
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
    } catch (error) {
      setStatus("Nie udało się wczytać społeczności: " + (error.message || "błąd połączenia."), "error");
    }

    $("friend-search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      searchCollectors($("friend-search-input").value.trim());
    });
    $("friend-country-filter").addEventListener("change", () => { state.collectionCountry = $("friend-country-filter").value; state.collectionPage = 1; renderFriendCollection(); });
    $("friend-page-previous").addEventListener("click", () => { state.collectionPage--; renderFriendCollection(); });
    $("friend-page-next").addEventListener("click", () => { state.collectionPage++; renderFriendCollection(); });
    window.addEventListener("resize", () => { if (!$("friend-collection-panel").hidden) renderFriendCollection(); });
    $("close-friend-collection").addEventListener("click", () => {
      $("friend-collection-panel").hidden = true;
    });
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
