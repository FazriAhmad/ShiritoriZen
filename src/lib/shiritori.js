import { VOCABULARY } from "./vocabulary.js";

const SMALL = "ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ";
const LARGE = "あいうえおつやゆよわアイウエオツヤユヨワ";
// Hampir tidak ada kata yang diawali huruf ini, jadi dipakai huruf yang bunyinya sama.
const SAME_SOUND = { ぢ: "じ", づ: "ず", を: "お", ヂ: "ジ", ヅ: "ズ", ヲ: "オ", ヴ: "ブ" };

const SCRIPT_PATTERN = { hiragana: /^[ぁ-ゔー]+$/, katakana: /^[ァ-ヴー]+$/ };

export const isInScript = (word, script) => SCRIPT_PATTERN[script].test(word);

// Awalan untuk kata berikutnya: ー diabaikan, huruf kecil dibaca besar (じしょ -> よ).
export function nextChar(word) {
  const last = word.replace(/ー+$/, "").slice(-1);
  const small = SMALL.indexOf(last);
  return small >= 0 ? LARGE[small] : SAME_SOUND[last] ?? last;
}

export const usedWords = (history) => new Set(history.map((h) => h.text.match(/^P\d: (.*?) \(/)?.[1]));

export function pickWord(script, targetChar, history) {
  const used = usedWords(history);
  const choices = VOCABULARY[script].filter((e) => e.word[0] === targetChar && !used.has(e.word));
  return choices[Math.floor(Math.random() * choices.length)];
}
