import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const VAPID_PUBLIC_KEY = "BFeg9CUeX_V9CbAHYEpIG7_VvDBJcNvcgvSdKqnSky1YsBRCzpAoKO3FAMv-kl297CQIP8ZclYK7pQN468KoO10";
const VAPID_SUBJECT = "https://jjakjamnik.github.io/album-tablic/";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token || token === authorization) return json({ error: "Brak sesji użytkownika." }, 401);

    const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    const publishableKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY") || "";
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const serviceKey = secretKeys.default || secretKeys.service_role || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!publishableKey || !serviceKey) return json({ error: "Brak konfiguracji kluczy Supabase." }, 500);

    const authClient = createClient(Deno.env.get("SUPABASE_URL")!, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) return json({ error: "Sesja jest nieprawidłowa lub wygasła." }, 401);
    const user = userData.user;

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const body = await req.json();
    const action = body.action;

    if (action === "subscribe") {
      const subscription = body.subscription;
      if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
        return json({ error: "Nieprawidłowa subskrypcja Push." }, 400);
      }
      let endpointUrl: URL;
      try { endpointUrl = new URL(String(subscription.endpoint)); }
      catch (_error) { return json({ error: "Nieprawidłowy adres subskrypcji." }, 400); }
      const host = endpointUrl.hostname.toLowerCase();
      const trustedPushHost = host === "fcm.googleapis.com" ||
        host === "updates.push.services.mozilla.com" ||
        host.endsWith(".push.services.mozilla.com") ||
        host === "web.push.apple.com" ||
        host.endsWith(".notify.windows.com");
      if (endpointUrl.protocol !== "https:" || !trustedPushHost) {
        return json({ error: "Adres subskrypcji nie należy do obsługiwanego dostawcy Push." }, 400);
      }
      const { error: deleteError } = await admin.from("push_subscriptions")
        .delete().eq("endpoint", subscription.endpoint);
      if (deleteError) throw deleteError;

      const { error: insertError } = await admin.from("push_subscriptions").insert({
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
        user_agent: String(body.userAgent || "").slice(0, 500),
        updated_at: new Date().toISOString(),
      });
      if (insertError) throw insertError;
      return json({ ok: true, subscribed: true });
    }

    if (action === "unsubscribe") {
      const endpoint = String(body.endpoint || "");
      if (!endpoint.startsWith("https://")) return json({ error: "Nieprawidłowy adres subskrypcji." }, 400);
      const { error } = await admin.from("push_subscriptions")
        .delete().eq("user_id", user.id).eq("endpoint", endpoint);
      if (error) throw error;
      return json({ ok: true, subscribed: false });
    }

    if (action !== "notify") return json({ error: "Nieznana operacja." }, 400);
    const eventType = body.eventType;
    if (eventType !== "new_sticker" && eventType !== "friend_online") {
      return json({ error: "Nieznany typ powiadomienia." }, 400);
    }

    const { data: senderProfile, error: senderError } = await admin.from("account_profiles")
      .select("username").eq("user_id", user.id).maybeSingle();
    if (senderError) throw senderError;
    const username = senderProfile?.username || "Znajomy";

    const { data: connections, error: connectionError } = await admin.from("friend_connections")
      .select("requester_id,recipient_id")
      .or("requester_id.eq." + user.id + ",recipient_id.eq." + user.id)
      .eq("status", "accepted");
    if (connectionError) throw connectionError;

    const friendIds = [...new Set((connections || []).map((row: any) =>
      row.requester_id === user.id ? row.recipient_id : row.requester_id
    ))];
    if (!friendIds.length) return json({ ok: true, delivered: 0 });

    const preferenceColumn = eventType === "new_sticker" ? "notify_new_stickers" : "notify_friend_online";
    const { data: profiles, error: profileError } = await admin.from("account_profiles")
      .select("user_id,notify_new_stickers,notify_friend_online")
      .in("user_id", friendIds);
    if (profileError) throw profileError;

    const recipients = (profiles || []).filter((profile: any) => profile[preferenceColumn] === true);
    let delivered = 0;
    let attempted = 0;

    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
    if (!vapidPrivateKey) {
      return json({ error: "Brak klucza VAPID_PRIVATE_KEY w ustawieniach Edge Functions." }, 503);
    }
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, vapidPrivateKey);

    for (const recipient of recipients) {
      if (eventType === "friend_online") {
        const { data: previous, error: cooldownReadError } = await admin.from("push_delivery_cooldowns")
          .select("last_sent_at")
          .eq("recipient_id", recipient.user_id)
          .eq("sender_id", user.id)
          .eq("event_type", eventType)
          .maybeSingle();
        if (cooldownReadError) throw cooldownReadError;
        if (previous?.last_sent_at && Date.now() - new Date(previous.last_sent_at).getTime() < 15 * 60 * 1000) {
          continue;
        }
        const { error: cooldownWriteError } = await admin.from("push_delivery_cooldowns").upsert({
          recipient_id: recipient.user_id,
          sender_id: user.id,
          event_type: eventType,
          last_sent_at: new Date().toISOString(),
        }, { onConflict: "recipient_id,sender_id,event_type" });
        if (cooldownWriteError) throw cooldownWriteError;
      }

      const { data: subscriptions, error: subscriptionError } = await admin.from("push_subscriptions")
        .select("id,endpoint,p256dh,auth")
        .eq("user_id", recipient.user_id);
      if (subscriptionError) throw subscriptionError;

      const notification = eventType === "new_sticker"
        ? { title: "Nowa tablica w albumie", body: username + " dodał nową tablicę do kolekcji.", url: "./friends/index.html" }
        : { title: "Znajomy jest online", body: username + " jest teraz online.", url: "./friends/index.html" };

      for (const sub of subscriptions || []) {
        attempted++;
        try {
          await webpush.sendNotification({
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          }, JSON.stringify({
            ...notification,
            icon: "./icons/app-icon.jpg",
            badge: "./icons/app-icon.jpg",
            tag: eventType === "friend_online" ? "friend-online-" + user.id : "new-sticker-" + user.id + "-" + Date.now(),
          }), { TTL: 3600 });
          delivered++;
        } catch (pushError: any) {
          const statusCode = pushError?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            await admin.from("push_subscriptions").delete().eq("id", sub.id);
          } else {
            console.error("Push delivery failed:", statusCode || "unknown");
          }
        }
      }
    }

    return json({ ok: true, delivered, attempted });
  } catch (error: any) {
    console.error("send-push error:", error?.message || error);
    return json({ error: error?.message || "Wystąpił błąd wysyłania powiadomienia." }, 500);
  }
});
