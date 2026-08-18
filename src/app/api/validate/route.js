import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const word = searchParams.get('word');

  if (!word) {
    return NextResponse.json({ valid: false, reason: "Kata tidak boleh kosong" }, { status: 400 });
  }

  try {
    // Jisho API URL
    const response = await fetch(`https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`);
    const data = await response.json();

    // Validasi: Apakah kata tersebut ada di hasil pencarian Jisho?
    // Kita cek apakah ada entry yang kata-nya (word atau reading) sama persis dengan input
    const exactMatch = data.data.find(entry => {
      return entry.japanese.some(j => j.word === word || j.reading === word);
    });

    if (exactMatch) {
      // Ambil arti pertama (English)
      const meaning = exactMatch.senses[0].english_definitions.join(', ');
      return NextResponse.json({ 
        valid: true, 
        meaning: meaning,
        full_data: exactMatch
      });
    } else {
      return NextResponse.json({ 
        valid: false, 
        reason: "Kata tidak ditemukan di kamus!" 
      });
    }
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ 
      valid: false, 
      reason: "Gagal menghubungi server kamus" 
    }, { status: 500 });
  }
}
