# Panduan pengguna

Tombol **Mulai panduan** tampil pertama kali di dashboard yang siap dan dapat
diakses. Setelah dipakai, tombol menjadi **Panduan**. Pengguna dapat memulai
ulang kapan saja; tidak ada panduan yang terbuka otomatis. Penanda ini disimpan
per akun di browser, bukan di Supabase.

Untuk menyembunyikan tombol, buka **Pengaturan** dan matikan **Tampilkan tombol
Panduan**. Pengaturan ini juga menutup panduan yang sedang terbuka dan dapat
dinyalakan kembali dari tempat yang sama.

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

Tombol **Panduan** langsung membuka galeri bergambar. Setiap gambar menyorot
satu kontrol dengan satu instruksi, dan panah kiri atau kanan berpindah gambar.
Ikon **Sorot menu** membuka panduan yang meredupkan area lain di dashboard. Materi galeri
berada di `public/workspace-practice.js`. Setiap halaman menjelaskan di mana
mencari kontrol, apa yang diisi di aplikasi, dan cara memeriksa hasilnya.
Ilustrasi ini bukan tangkapan layar atau formulir. Panduan Kasus menggunakan
alur Himbauan dengan BA, pembayaran, pembetulan SPT, dan SP3P2DK. Panduan
Tugas Saya mencakup cara memeriksa penyelesaian tugas yang ditautkan pada
lini masa kasus. Jangan hubungkan ilustrasi dengan API atau penyimpanan dashboard.

Narasi Bahasa Indonesia mulai saat pengguna membuka panduan atau berpindah
langkah, jika suara tersedia di browser. **Hentikan narasi** hanya menghentikan
langkah saat ini. **Bisukan suara** berlaku untuk langkah berikutnya dan
disimpan per akun di browser. Narasi hanya membaca materi panduan, bukan
data pekerjaan atau klien.
