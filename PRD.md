# PRD — Redesign Sambung Kata (Shiritori)

> Draft buat didiskusikan. Belum ada kode yang diubah.

## Keputusan Scope (final)

**Referensi cuma dipakai buat tampilan.** Semua yang sudah jalan sekarang — Firebase Realtime Database (multiplayer lintas device), validasi kata lewat `/api/validate`, aturan main, state game — **tidak diubah sama sekali**. Yang diganti cuma lapisan UI: tema visual, komponen, animasi, icon. Ini jadi **redesign visual di atas Next.js yang sudah ada**, bukan migrasi ke Vite atau tulis ulang logic.

Ini menjawab pertanyaan terbuka #1 dan #2 di bawah — sisanya (#3-#5) masih relevan buat dibahas.

## Latar Belakang

Project "Sambung Kata" (game Shiritori — kata Jepang, kata berikutnya harus mulai dari huruf terakhir kata sebelumnya) sekarang jalan sebagai satu file besar (`src/app/page.js`, ~1100 baris, styling `<style jsx>` manual). Fungsional, tapi:
- Semua logic + UI + style jadi satu komponen raksasa, susah di-maintain
- Zero dependency (no framer-motion, no icon library) — semua efek visual di-hardcode manual

Kamu sudah taruh folder referensi (`referensi-sambung-kata/`, Vite+React+TS) yang jauh lebih matang secara arsitektur dan sudah bawa tema visual gelap ala Jepang (amber/rose/violet, `font-jp-serif`, glassmorphism, dekorasi torii/sakura/brush). Dokumen ini membandingkan keduanya dan usulkan apa yang layak diadopsi.

## Perbandingan Cepat

| Aspek | Versi Live (`src/app`) | Referensi (`referensi-sambung-kata`) |
|---|---|---|
| Struktur kode | 1 file, semua logic+UI campur | Terpisah rapi: `components/` (Menu, Lobby, Game, GameOver, PlayerCard, WordHistory, Confetti, BackgroundDecor) + `lib/` (game, dictionary, ai, japanese, sounds, speech, firebase, id) |
| Styling | `<style jsx>` manual, tema cerah (teal/plum) | Tailwind CSS 4 + tema gelap Jepang (amber/rose/violet), dekorasi SVG (torii, sakura, brush) |
| Animasi | CSS keyframes manual (shake, confetti jatuh) | `framer-motion` — transisi antar layar, pulse ring pemain aktif, spring animation |
| Icon | Emoji (🎮🌐✕👑❤️) | `lucide-react` (SVG icon konsisten) |
| Validasi kata | 1 langkah: fetch `/api/validate` (route Next.js) | 2 langkah: cek kamus lokal dulu (instan) → fallback Jisho.org, ada cache 1 jam |
| Validasi struktur | Cek awalan huruf + belum dipakai saja | Validasi lengkap & jelas per-jenis error: kosong, salah aksara, kurang dari 2 huruf, kata diulang, salah huruf awal, berakhir ん/ン |
| Nama pemain | Fixed "P1"/"P2"/"COMP (AI)" | Bisa isi nama sendiri |
| Suara | 2 efek (fanfare menang, sound kalah), disintesis manual | 8 efek (klik, benar, salah, tick countdown, timeout, kalah, fanfare, mulai) + tombol mute, disintesis dengan pola sama (Web Audio, tanpa file) |
| AI lawan | Selalu pilih kata pertama yang cocok dari daftar | Kadang sengaja "fumble" (1/8 kali) biar tidak sempurna, milih dari kata-kata terpanjang secara acak (lebih natural) |
| Kosakata | ~52 kata hardcode di komponen | ~221 kata di file terpisah (`japaneseWords.ts`) |
| Text-to-speech | Otomatis tiap kata benar | Otomatis + tombol manual buat dengar ulang sebelum submit, dan di layar game-over bisa klik kata riwayat buat didengar lagi |
| Multiplayer | **Firebase Realtime Database sungguhan** — lintas device/internet, room tersimpan di server | ⚠️ **Simulasi lokal doang** — pakai `BroadcastChannel` + `localStorage`, cuma jalan antar-tab di 1 perangkat yang sama (lihat catatan di bawah) |
| Game over | Skor + tombol main lagi/menu | Skor + urutan ranking + badge pemenang + kata-kata terakhir yang bisa diputar ulang + catatan khusus utk mode local |

## ⚠️ Yang Perlu Diperhatikan Sebelum Lanjut

**Multiplayer di folder referensi itu bukan online sungguhan.** Komentar di `lib/firebase.ts` bilang eksplisit: itu cuma implementasi "local" (BroadcastChannel + localStorage) biar project bisa langsung jalan tanpa perlu setup Firebase credentials — dua pemain cuma bisa main kalau buka 2 tab di komputer yang sama, **tidak bisa** main dari HP teman di tempat lain. Ini kebalikan dari versi live sekarang yang sudah pakai Firebase Realtime Database sungguhan (lintas device).

Jadi kalau redesign ini jalan, **room online lintas-device harus tetap pakai `firebase.js` yang sudah ada sekarang** — bukan file `firebase.ts` dari referensi. Interface-nya (`createRoom`, `joinRoom`, `subscribeToRoom`, dst.) di referensi didesain supaya gampang di-swap ke backend asli, jadi tinggal ganti isinya pakai Firebase Realtime Database yang lama, bukan nulis ulang dari nol.

## Lingkup Redesign (UI saja)

Ini yang masuk lingkup — semua murni lapisan tampilan, tidak menyentuh Firebase sync / validasi kata / aturan main:

1. **Struktur komponen terpisah** — pecah `page.js` jadi komponen presentasional (Menu/Lobby/Game/GameOver/PlayerCard/dst.), state & handler tetap sama, cuma dipindah biar rapi
2. **Tema visual gelap Jepang + Tailwind** — ganti dari tema cerah teal/plum ke gelap amber/rose/violet dengan dekorasi torii/sakura
3. **`framer-motion` buat transisi** — perpindahan splash→lobby→game→gameover jadi mulus (`AnimatePresence`), ganti CSS class `animate-in` yang sekarang
4. **`lucide-react`** — ganti emoji (🎮🌐✕👑❤️) jadi icon SVG konsisten
5. Layout ulang kartu pemain, area kata, timer, riwayat — reuse struktur referensi (`PlayerCard`, `WordHistory`) tapi data-nya tetap dari state yang sudah ada

**Di luar lingkup dulu** (item ini dari referensi tapi menyentuh behavior, bukan cuma tampilan — perlu izin eksplisit kalau mau ikut dimasukkan):
- Validasi kata 2-lapis (lokal+cache sebelum Jisho) — sekarang tetap pakai `/api/validate` apa adanya
- Nama pemain custom, tombol mute, sound effect tambahan — nambah state/fitur baru, bukan restyle
- AI lebih "manusiawi" (sengaja salah) & kosakata 221 kata — mengubah cara AI main & data yang dipakai

## Yang Dipertahankan Apa Adanya

- **Firebase Realtime Database sungguhan** buat multiplayer online (bukan simulasi dari referensi)
- Aturan main inti: shiritori standar, 5 nyawa, 45 detik/giliran, +10 poin/kata, kalah kalau berakhir ん/ン
- Deploy target (Firebase Hosting / Vercel — tinggal pilih salah satu, dua-duanya sudah pernah disentuh di project ini)

## Keputusan (sudah disepakati)

1. **Dependency baru boleh ditambah**: `tailwindcss`, `framer-motion`, `lucide-react` masuk ke `package.json` live.
2. **Dekorasi latar SVG** (torii/sakura/brush) dari referensi **diikutkan**.
3. **Fitur di luar lingkup ditunda** — nama pemain custom, mute, sound tambahan, AI diperbarui, validasi 2-lapis: semua **tidak** dikerjakan di redesign ini, dibahas terpisah nanti.
