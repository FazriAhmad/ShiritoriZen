import test from "node:test";
import assert from "node:assert/strict";
import { VOCABULARY } from "./vocabulary.js";
import { isInScript, nextChar, pickWord, usedWords } from "./shiritori.js";

const SCRIPTS = ["hiragana", "katakana"];
const move = (p, word) => ({ text: `P${p}: ${word} (arti)` });

test("semua kosakata memakai aksara yang benar, unik, punya arti, dan tidak berakhir ん", () => {
  for (const s of SCRIPTS) {
    const words = VOCABULARY[s].map((e) => e.word);
    assert.equal(new Set(words).size, words.length);
    for (const { word, meaning } of VOCABULARY[s]) {
      assert.ok(isInScript(word, s) && word.length > 1 && meaning, word);
      assert.doesNotMatch(nextChar(word), /[んン]/, word);
    }
  }
});

test("setiap huruf yang bisa menjadi awalan punya minimal 3 kata", () => {
  const rows = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわがぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽ";
  const toKatakana = (c) => String.fromCharCode(c.charCodeAt(0) + 0x60);
  const few = [];
  for (const s of SCRIPTS) {
    for (const h of rows) {
      const c = s === "hiragana" ? h : toKatakana(h);
      const n = VOCABULARY[s].filter((e) => e.word[0] === c).length;
      if (n < 3) few.push(`${c}=${n}`);
    }
  }
  assert.deepEqual(few, []);
});

test("huruf kecil, ー, dan bunyi kembar menjadi awalan yang bisa dijawab", () => {
  const cases = { じしょ: "よ", でんしゃ: "や", コーヒー: "ヒ", ソファー: "ア", はなぢ: "じ", さくら: "ら" };
  for (const [word, expected] of Object.entries(cases)) assert.equal(nextChar(word), expected, word);
});

test("kata yang sudah dipakai siapa pun tidak dipilih lagi", () => {
  const all = VOCABULARY.hiragana.filter((e) => e.word[0] === "る");
  const history = all.slice(1).map((e, i) => move((i % 2) + 1, e.word));
  for (let i = 0; i < 50; i++) assert.equal(pickWord("hiragana", "る", history).word, all[0].word);
  assert.equal(pickWord("hiragana", "る", [...history, move(2, all[0].word)]), undefined);
});

test("kata pendek tidak dianggap terpakai karena muncul di dalam kata lain", () => {
  const used = usedWords([move(1, "すいか"), { text: "P1: Harus diawali 'か'! (-1 Nyawa)" }]);
  assert.ok(used.has("すいか") && !used.has("いか") && !used.has("か"));
});

test("kanji atau aksara campuran ditolak", () => {
  assert.equal(isInScript("お茶", "hiragana"), false);
  assert.equal(isInScript("けしゴム", "hiragana"), false);
  assert.equal(isInScript("カメラ", "katakana"), true);
});
