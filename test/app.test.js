const test = require("node:test");
const assert = require("node:assert");
const app = require("../server");

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = "http://127.0.0.1:" + server.address().port;
});

test.after(() => server.close());

test("health endpoint returns ok", async () => {
  const res = await fetch(base + "/health");
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: "ok" });
});

test("can post and read feedback", async () => {
  const post = await fetch(base + "/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "Great session" })
  });
  assert.strictEqual(post.status, 201);
  const list = await (await fetch(base + "/api/feedback")).json();
  assert.ok(list.some((i) => i.text === "Great session"));
});

test("empty feedback is rejected", async () => {
  const res = await fetch(base + "/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "   " })
  });
  assert.strictEqual(res.status, 400);
});
