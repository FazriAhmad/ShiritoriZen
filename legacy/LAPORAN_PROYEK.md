# Laporan Proyek: Shiritori Zen (Game Sambung Kata Jepang)

Proyek ini adalah sebuah aplikasi web permainan **Shiritori** (sambung kata) tradisional Jepang yang dirancang dengan estetika modern dan fitur interaktif yang lengkap.

## 1. Ringkasan Proyek
- **Nama Aplikasi:** Shiritori Zen
- **Tujuan:** Memberikan sarana belajar kosakata Bahasa Jepang melalui permainan sambung kata yang menantang dan edukatif.
- **Teknologi Utama:** HTML5, CSS3 (Vanilla), JavaScript (ES6+), Web Speech API.

## 2. Fitur Utama
Aplikasi ini dilengkapi dengan berbagai fitur premium:

### A. Mekanisme Permainan
- **Sistem Sambung Kata:** Pemain harus memasukkan kata yang berawalan dengan karakter terakhir dari kata sebelumnya.
- **Dukungan Aksara:** Mendukung penggunaan **Hiragana** dan **Katakana**.
- **Validasi Cerdas:** Sistem secara otomatis memvalidasi kebenaran input berdasarkan aksara yang dipilih, aturan "n" (ん/ン), dan kata yang sudah digunakan sebelumnya.
- **Kamus Internal:** Dilengkapi dengan daftar kosakata beserta artinya dalam Bahasa Indonesia.

### B. Mode Permainan
- **VS Computer (AI):** Bermain melawan algoritma komputer yang akan merespons dengan kata yang valid.
- **Player vs Player (Lokal):** Mode kompetisi antara dua pemain di satu perangkat.

### C. Antarmuka & Pengalaman Pengguna (UI/UX)
- **Desain Premium:** Menggunakan tema "Zen" dengan sentuhan tradisional Jepang, palet warna *Crimson Red* dan *Gold*, serta efek *Glassmorphism*.
- **Responsif:** Tampilan optimal baik di desktop maupun perangkat mobile.
- **Fitur Audio:**
  - **Efek Suara:** Notifikasi suara saat berhasil mengirimkan kata.
  - **Text-to-Speech (TTS):** Mengucapkan kata dalam Bahasa Jepang dengan pelafalan asli menggunakan *Web Speech API*.
- **Sistem Survival:** Dilengkapi dengan sistem nyawa (*lives*) dan waktu tunggu (45 detik per giliran) untuk meningkatkan ketegangan permainan.

## 3. Detail Teknis (Tech Stack)
1. **HTML5:** Struktur semantik untuk aksesibilitas dan SEO.
2. **CSS3:** 
   - Variabel CSS untuk tema warna yang konsisten.
   - Flexbox & Grid untuk tata letak yang presisi.
   - Animasi transisi untuk kesan yang halus (*smooth*).
3. **JavaScript:**
   - Manajemen *State* permainan yang dinamis.
   - Integrasi *Speech Synthesis* untuk fitur suara.
   - Logika AI untuk pemilihan kata otomatis.

## 4. Cara Menjalankan
1. Pastikan semua file (`index.html`, `styles.css`, `script.js`) berada dalam satu direktori.
2. Buka `index.html` menggunakan peramban modern (Chrome, Edge, atau Firefox).
3. Pilih jenis aksara dan mode permainan pada menu utama.

## 5. Kesimpulan
Shiritori Zen bukan hanya sekadar permainan, melainkan alat bantu pembelajaran yang interaktif. Dengan penggabungan antara teknologi web modern dan elemen budaya tradisional, aplikasi ini menawarkan pengalaman pengguna yang unik dan mendalam.

---
*Laporan ini disusun sebagai dokumentasi pengembangan proyek portofolio sambung kata.*
