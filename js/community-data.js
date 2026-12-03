/* =========================================================
   ALBUM TABLIC — WSPÓLNE ZAPYTANIA SPOŁECZNOŚCI
   Odczyt zaakceptowanych relacji i profili znajomych.
   ========================================================= */
(function (global) {
  "use strict";

  function otherUserIds(rows, userId) {
    return [...new Set((rows || [])
      .map(row => row.requester_id === userId ? row.recipient_id : row.requester_id)
      .filter(Boolean))];
  }

  async function loadAcceptedConnections(client, userId, options) {
    const settings = options || {};
    const select = settings.select || "requester_id,recipient_id";
    let query = client.from("friend_connections")
      .select(select)
      .or("requester_id.eq." + userId + ",recipient_id.eq." + userId)
      .eq("status", "accepted");

    if (settings.orderByCreatedAt) {
      query = query.order("created_at", { ascending: false });
    }

    const result = await query;
    if (result.error) throw result.error;
    return result.data || [];
  }

  async function loadProfiles(client, userIds, select) {
    const ids = [...new Set((userIds || []).filter(Boolean))];
    if (!ids.length) return [];

    const result = await client.from("account_profiles")
      .select(select || "user_id,username")
      .in("user_id", ids);

    if (result.error) throw result.error;
    return result.data || [];
  }

  global.AlbumCommunityData = Object.freeze({
    otherUserIds,
    loadAcceptedConnections,
    loadProfiles
  });
})(window);
