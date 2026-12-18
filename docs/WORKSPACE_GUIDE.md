# Panduan pengguna

Tombol **Mulai panduan** tampil pertama kali di dashboard yang siap dan dapat
diakses. Setelah dipakai, tombol menjadi **Panduan**. Pengguna dapat memulai
ulang kapan saja; tidak ada panduan yang terbuka otomatis. Penanda ini disimpan
per akun di browser, bukan di Supabase.

Untuk menyembunyikan tombol, buka **Pengaturan** dan matikan **Tampilkan tombol
Panduan**. Gunakan **Buka panduan semua menu** di Pengaturan untuk membuka
panduan umum tanpa menyalakan kembali tombol mengambang.

Teks Bahasa Indonesia berada di objek `guides` dalam
`public/workspace-guide.js`. Setiap langkah berisi pemilih elemen, judul, dan
penjelasan. Gunakan `null` untuk langkah umum tanpa sorotan. Langkah dilewati
jika kontrol tidak terlihat atau sedang tidak dapat dipakai. Tulis petunjuk
yang menjelaskan tujuan kontrol dan hal yang harus diperiksa sebelum bertindak.
Jangan memasukkan informasi klien atau kode klaim ke dalam materi panduan.

Untuk menambah panduan khusus tab, tambahkan entri dengan format
`id-menu:tab` dan pastikan konteks tab tersedia dari `syncWorkspaceGuide`.
Panduan tidak membuka menu, mengeklik kontrol, atau menyimpan data sendiri.
Perubahan panduan tidak memerlukan migrasi database.

Tombol **Panduan** langsung membuka galeri bergambar pada **Menu ini**. Pilih
**Semua menu** untuk melihat fungsi setiap menu utama yang dapat diakses akun,
termasuk Pusat Notifikasi dan Pengaturan, tanpa berpindah dari halaman kerja.
Pilih menu dari daftar atau jelajahi dengan panah. Setiap gambar menyorot
satu kontrol dengan satu instruksi, dan panah kiri atau kanan berpindah gambar.
Ikon **Sorot menu** membuka panduan yang meredupkan area lain di dashboard. Materi galeri
berada di `public/workspace-practice.js`. Setiap halaman menjelaskan di mana
mencari kontrol, apa yang diisi di aplikasi, dan cara memeriksa hasilnya.
Panduan Kasus, Tugas Saya, serta Pekerjaan Bulanan dan Tahunan memakai tangkapan
layar antarmuka dengan data fiktif di `public/guide-screens/`. Panduan Kasus
menunjukkan Himbauan dari surat masuk hingga SP3P2DK, termasuk tabel NTPN.
Panduan Tugas Saya menunjukkan catatan tugas yang ditautkan pada lini masa kasus.
Panduan lain masih memakai ilustrasi. Gambar hanya untuk dilihat, bukan formulir.

Narasi Bahasa Indonesia mulai saat pengguna membuka panduan atau berpindah
langkah, jika suara tersedia di browser. **Hentikan narasi** hanya menghentikan
langkah saat ini. **Bisukan suara** berlaku untuk langkah berikutnya dan
disimpan per akun di browser. Narasi hanya membaca materi panduan, bukan
data pekerjaan atau klien.

## Preview pengambilan gambar

Jalankan `node scripts/guide-capture-preview.cjs 4187`, lalu buka
`http://127.0.0.1:4187/demo.html?view=cases-view&stage=progress`.
Ganti `stage` dengan `empty`, `ba`, `payment`, `revision`, atau
`closed` untuk melihat tahapan lain. Gunakan `view=my-work-view` untuk membuka
Tugas Saya, `task=complete` untuk menyiapkan contoh tugas selesai yang tertaut,
dan `view=matrix-view` untuk antrean bulanan. Buka
`/annual-accounting-sheet-demo.html` dengan atau tanpa `?team=tax` untuk lembar
tahunan. Server berjalan di loopback, tidak membaca konfigurasi Supabase,
dan memblokir permintaan API. Jangan gunakan layar produksi untuk materi panduan.

Simpan tangkapan mentah di luar `public/`. Skrip `scripts/crop-guide-screenshots.ps1`
dapat memotong gambar dan menyorot satu kontrol dari manifest yang dipetakan
berdasarkan nama file, dengan kotak area `a` dan kontrol `b` (`x`, `y`, `w`, `h`,
`vh` dalam piksel CSS). Periksa hasilnya sebelum menambahkan JPG final ke
`public/guide-screens/` dan daftar aset di `lib/public-ui-assets.ts`.
