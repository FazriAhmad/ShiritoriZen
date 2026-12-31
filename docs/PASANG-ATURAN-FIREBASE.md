# Memasang aturan akses Firebase

Urutannya penting. Kalau terbalik, mode online di situs akan berhenti berfungsi.

## 1. Aktifkan login anonim (sebelum versi baru di-deploy)
Pemain tidak perlu membuat akun. Firebase hanya memberi tiap pemain nomor acak.

1. Buka https://console.firebase.google.com/project/sambungkata-7220a/authentication/providers
2. Kalau diminta, klik **Get started**.
3. Pada tab **Sign-in method**, pilih **Anonymous**, aktifkan, lalu **Save**.

Langkah ini tidak memengaruhi situs yang sedang berjalan.

## 2. Deploy versi baru
Push ke GitHub, tunggu Vercel selesai, lalu buat satu room dan masuk dari perangkat lain.
Aturan lama masih terpasang, jadi permainan tetap berjalan seperti biasa.

## 3. Pasang aturan baru
Lakukan setelah langkah 2 berhasil dan saat tidak ada yang sedang bermain.

1. Buka https://console.firebase.google.com/project/sambungkata-7220a/database/sambungkata-7220a-default-rtdb/rules
2. Salin aturan lama ke file di komputer sebagai cadangan.
3. Ganti seluruh isinya dengan isi `database.rules.json`, lalu klik **Publish**.

Room lama dan halaman yang masih memakai versi lama tidak bisa dipakai lagi. Pemain cukup memuat ulang halaman.

## 4. Periksa
- Buat room, masuk dari perangkat lain, dan mainkan beberapa giliran.
- Coba masuk dari perangkat ketiga. Harus ditolak.
- Buka https://sambungkata-7220a-default-rtdb.asia-southeast1.firebasedatabase.app/rooms.json?shallow=true. Harus muncul "Permission denied".

## Kalau ada masalah
Tempel kembali aturan lama dari cadangan, lalu klik **Publish**.
