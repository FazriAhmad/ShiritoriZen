const JISHO_URL = "https://jisho.org/api/v1/search/words?keyword=";
const MAX_WORD_LENGTH = 50;

// Mengembalikan { valid: true, meaning }, { valid: false, reason }, atau
// { valid: false, unavailable: true, reason } kalau kamusnya sendiri yang gagal.
export async function lookupWord(input, fetchFn = fetch) {
  const word = (input ?? "").trim();
  if (!word) return { valid: false, reason: "Kata tidak boleh kosong" };
  if (word.length > MAX_WORD_LENGTH) return { valid: false, reason: "Kata terlalu panjang" };

  try {
    const response = await fetchFn(JISHO_URL + encodeURIComponent(word), {
      // Jisho menolak (403) User-Agent bawaan Node, jadi aplikasi harus menyebut namanya sendiri.
      headers: { "User-Agent": "shiritori-game/1.0", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Jisho membalas ${response.status}`);

    const { data } = await response.json();
    const match = data.find((entry) => entry.japanese.some((j) => j.word === word || j.reading === word));
    if (!match) return { valid: false, reason: "Kata tidak ditemukan di kamus!" };
    return { valid: true, meaning: (match.senses[0]?.english_definitions.join(", ") ?? "").slice(0, 200) };
  } catch (error) {
    console.error("Kamus gagal:", error.message);
    return { valid: false, unavailable: true, reason: "Kamus sedang tidak bisa dihubungi" };
  }
}
