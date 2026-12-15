"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const keepAwake = require("../api/keep-awake.js");

const saved = { env: { ...process.env }, fetch: globalThis.fetch, log: console.log, error: console.error };
let logged;

beforeEach(() => {
  for (const name of ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]) {
    delete process.env[name];
  }
  process.env.SUPABASE_URL = "https://example.supabase.co/";
  process.env.SUPABASE_ANON_KEY = "public-key";
  logged = [];
  console.log = console.error = (line) => logged.push(line);
});

afterEach(() => {
  process.env = { ...saved.env };
  globalThis.fetch = saved.fetch;
  console.log = saved.log;
  console.error = saved.error;
});

async function run() {
  const result = {};
  const response = {
    status(code) { result.status = code; return this; },
    json(body) { result.body = body; }
  };
  await keepAwake({}, response);
  return result;
}

test("keep-awake makes one read, with no passphrase", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => { calls.push({ url, options }); return { ok: true, status: 200 }; };
  assert.deepEqual(await run(), { status: 200, body: { ok: true } });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://example.supabase.co/rest/v1/rnmb_settings?select=*&limit=1");
  assert.equal(calls[0].options.method, undefined);
  assert.deepEqual(calls[0].options.headers, { apikey: "public-key" });
});

test("keep-awake reports a failed run when the database refuses or does not answer", async () => {
  globalThis.fetch = async () => ({ ok: false, status: 540 });
  assert.equal((await run()).status, 500);
  globalThis.fetch = async () => { throw new Error("no address"); };
  assert.equal((await run()).status, 500);
  assert.ok(logged.every((line) => !line.includes("public-key")));
});

test("keep-awake reports a failed run when Supabase is not configured", async () => {
  delete process.env.SUPABASE_URL;
  globalThis.fetch = async () => assert.fail("no request is expected");
  assert.equal((await run()).status, 500);
});
