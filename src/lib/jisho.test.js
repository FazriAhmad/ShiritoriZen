import test from "node:test";
import assert from "node:assert/strict";
import { lookupWord } from "./jisho.js";

const sakura = { japanese: [{ word: "桜", reading: "さくら" }], senses: [{ english_definitions: ["cherry tree"] }] };
const reply = (data, status = 200) => async () => new Response(JSON.stringify({ data }), { status });

test("kata yang ada diterima beserta artinya", async () => {
  assert.deepEqual(await lookupWord("さくら", reply([sakura])), { valid: true, meaning: "cherry tree" });
});

test("kata yang tidak cocok persis ditolak sebagai kesalahan pemain", async () => {
  const r = await lookupWord("さく", reply([sakura]));
  assert.equal(r.valid, false);
  assert.equal(r.unavailable, undefined);
});

test("identitas bawaan Node tidak dikirim ke Jisho", async () => {
  let ua;
  await lookupWord("さくら", async (_url, opts) => { ua = opts.headers["User-Agent"]; return reply([sakura])(); });
  assert.ok(ua && !/node|undici/i.test(ua));
});

test("kamus gagal ditandai unavailable, bukan kesalahan pemain", async () => {
  const failures = [
    async () => new Response("<html>403</html>", { status: 403 }),
    async () => new Response("<html>", { status: 200 }),
    async () => { throw new Error("koneksi putus"); },
  ];
  for (const f of failures) assert.equal((await lookupWord("さくら", f)).unavailable, true);
});

test("input kosong atau terlalu panjang tidak dikirim ke Jisho", async () => {
  const never = async () => assert.fail("tidak boleh memanggil Jisho");
  for (const w of [null, "  ", "あ".repeat(51)]) {
    const r = await lookupWord(w, never);
    assert.equal(r.valid, false);
    assert.equal(r.unavailable, undefined);
  }
});
