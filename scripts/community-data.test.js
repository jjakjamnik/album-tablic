"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = { window: {} };
const source = fs.readFileSync(path.join(__dirname, "../js/community/community-data.js"), "utf8");
vm.runInNewContext(source, context);
const communityData = context.window.AlbumCommunityData;

test("otherUserId returns the other side of a connection", () => {
  assert.equal(communityData.otherUserId({ requester_id: "me", recipient_id: "friend" }, "me"), "friend");
  assert.equal(communityData.otherUserId({ requester_id: "friend", recipient_id: "me" }, "me"), "friend");
});

test("otherUserIds returns unique non-empty counterpart IDs in order", () => {
  const rows = [
    { requester_id: "me", recipient_id: "friend-a" },
    { requester_id: "friend-b", recipient_id: "me" },
    { requester_id: "me", recipient_id: "friend-a" },
    { requester_id: "me", recipient_id: "" }
  ];
  assert.deepEqual(Array.from(communityData.otherUserIds(rows, "me")), ["friend-a", "friend-b"]);
});

test("acceptedConnectionsQuery preserves the accepted-connection query and ordering", () => {
  const calls = [];
  const query = {
    select(value) { calls.push(["select", value]); return this; },
    or(value) { calls.push(["or", value]); return this; },
    eq(...args) { calls.push(["eq", ...args]); return this; },
    order(...args) { calls.push(["order", ...args]); return this; }
  };
  const client = { from(table) { calls.push(["from", table]); return query; } };

  const result = communityData.acceptedConnectionsQuery(client, "user-1", {
    select: "id,requester_id,recipient_id,status,created_at",
    orderByCreatedAt: true
  });

  assert.equal(result, query);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["from", "friend_connections"],
    ["select", "id,requester_id,recipient_id,status,created_at"],
    ["or", "requester_id.eq.user-1,recipient_id.eq.user-1"],
    ["eq", "status", "accepted"],
    ["order", "created_at", { ascending: false }]
  ]);
});

test("acceptedConnectionsQuery defaults to the message-list columns without adding sort", () => {
  const calls = [];
  const query = {
    select(value) { calls.push(["select", value]); return this; },
    or(value) { calls.push(["or", value]); return this; },
    eq(...args) { calls.push(["eq", ...args]); return this; },
    order() { throw new Error("Default message query must not add ordering"); }
  };
  const client = { from(table) { calls.push(["from", table]); return query; } };

  communityData.acceptedConnectionsQuery(client, "user-2");

  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["from", "friend_connections"],
    ["select", "requester_id,recipient_id"],
    ["or", "requester_id.eq.user-2,recipient_id.eq.user-2"],
    ["eq", "status", "accepted"]
  ]);
});

test("loadProfiles deduplicates IDs and returns profile rows", async () => {
  const expected = [{ user_id: "friend-a", username: "A" }];
  const calls = [];
  const query = {
    select(value) { calls.push(["select", value]); return this; },
    in(column, ids) {
      calls.push(["in", column, ids]);
      return Promise.resolve({ data: expected, error: null });
    }
  };
  const client = { from(table) { calls.push(["from", table]); return query; } };

  const result = await communityData.loadProfiles(client, ["friend-a", "friend-a", "friend-b"], "user_id,username");

  assert.deepEqual(result, expected);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["from", "account_profiles"],
    ["select", "user_id,username"],
    ["in", "user_id", ["friend-a", "friend-b"]]
  ]);
});

test("loadProfiles skips the database query when there are no IDs", async () => {
  const client = { from() { throw new Error("Database should not be queried"); } };
  assert.deepEqual(Array.from(await communityData.loadProfiles(client, [])), []);
});

test("loadProfiles propagates Supabase errors", async () => {
  const failure = new Error("profile query failed");
  const query = {
    select() { return this; },
    in() { return Promise.resolve({ data: null, error: failure }); }
  };
  const client = { from() { return query; } };

  await assert.rejects(communityData.loadProfiles(client, ["friend-a"]), error => error === failure);
});
