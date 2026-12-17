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

Setiap langkah meredupkan area di luar sorotan. Pilih **Latihan contoh** untuk
mencoba alur terpisah dengan data fiktif. Materinya berada di
`public/workspace-practice.js`. Latihan Kasus menggunakan alur Himbauan
dengan BA, pembayaran lunas, pembetulan SPT, dan SP3P2DK. Latihan Tugas Saya
memperlihatkan entri pada lini masa kasus setelah menyelesaikan subtugas dan
tugas utama yang ditautkan. Semua input latihan hanya tersimpan selama dialog
terbuka; jangan hubungkan latihan dengan API atau penyimpanan dashboard.
