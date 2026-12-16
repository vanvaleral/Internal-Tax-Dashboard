create table public.team_review_templates (
  version integer primary key check (version > 0),
  template jsonb not null check (jsonb_typeof(template) = 'object'),
  created_at timestamptz not null default now(),
  created_by uuid,
  check (created_by is not null or version = 1)
);
alter table public.team_review_templates enable row level security;
revoke all on public.team_review_templates from public, anon, authenticated, service_role;
grant select, insert on public.team_review_templates to service_role;

insert into public.team_review_templates (version, template)
values (1, $seed$
{
  "title": "Evaluasi Rekan Kerja",
  "categories": [
    {
      "title": "Akurasi",
      "prompt": "Siapa yang pernah menemukan selisih penting dan memastikan angka yang keliru diperbaiki sebelum laporan atau SPT dikirim?",
      "example": "Menemukan selisih antara rekonsiliasi dan dokumen sumber, lalu mencatat koreksinya sebelum diperiksa atasan."
    },
    {
      "title": "Dukungan lintas tim",
      "prompt": "Siapa yang memudahkan pekerjaan tim lain dengan menyerahkan berkas lengkap dan menjelaskan apa yang masih perlu ditindaklanjuti?",
      "example": "Menyerahkan rekonsiliasi beserta dokumen sumber dan daftar hal yang masih perlu dikonfirmasi."
    },
    {
      "title": "Pemecahan masalah",
      "prompt": "Saat ada beberapa pilihan perlakuan pajak, siapa yang membantu tim membandingkan risiko dan menentukan langkah berikutnya?",
      "example": "Membandingkan dua perlakuan, menuliskan alasan dan risiko, lalu meminta arahan atasan."
    },
    {
      "title": "Membimbing rekan",
      "prompt": "Siapa yang pernah membimbing rekan hingga mampu menyelesaikan pekerjaan serupa secara mandiri?",
      "example": "Menjelaskan cara menelusuri selisih sehingga rekan dapat mengulang pemeriksaan sendiri."
    },
    {
      "title": "Kreativitas yang berdampak",
      "prompt": "Siapa yang mencoba cara kerja baru dan berhasil menghemat waktu, mengurangi kesalahan, atau memudahkan pekerjaan tim?",
      "example": "Mengelompokkan permintaan dokumen berdasarkan sumbernya agar klien tidak diminta mengirim berkas yang sama dua kali."
    }
  ],
  "criteria": [
    {
      "title": "Akurasi hasil kerja",
      "question": "Seberapa sering angka dalam laporan atau SPT yang disusun sesuai dengan dokumen pendukung?",
      "anchors": [
        "Menemukan selisih yang sulit terlihat, menelusuri penyebabnya, dan mencatat koreksinya.",
        "Angka sesuai dengan dokumen pendukung dan dasar perhitungannya jelas.",
        "Angka sering tidak sesuai dengan bukti sehingga rekan harus menghitung ulang."
      ],
      "short": true,
      "guide": ""
    },
    {
      "title": "Ketelitian",
      "question": "Sebelum menyerahkan berkas, seberapa teliti ia memeriksa masa pajak, versi dokumen, dan kelengkapan lampiran?",
      "anchors": [
        "Menangkap kesalahan di luar pengecekan rutin dan mencegahnya terulang.",
        "Memeriksa bagian penting dan menandai kekurangan.",
        "Sering melewatkan lampiran atau memakai versi keliru."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Menangani tugas baru",
      "question": "Saat belum ada contoh pekerjaan, bagaimana ia menentukan langkah pertama?",
      "anchors": [
        "Mengusulkan langkah kerja dan mengujinya pada sebagian kecil data sebelum melanjutkan.",
        "Memastikan hasil yang diminta dan menyepakati langkah awal dengan atasan.",
        "Sering melanjutkan tanpa memahami tujuan walau dapat meminta arahan."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Efisiensi dan revisi",
      "question": "Setelah menerima koreksi, apakah ia menerapkannya pada pekerjaan serupa agar kesalahan yang sama tidak terulang?",
      "anchors": [
        "Memperbaiki akar masalah di seluruh berkas terkait.",
        "Menerapkan koreksi pada pekerjaan berikutnya.",
        "Koreksi yang sama terus berulang meski sudah dijelaskan."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Tanggung jawab terhadap tenggat",
      "question": "Jika data klien terlambat, seberapa cepat ia memberi tahu tim dan menyepakati langkah berikutnya?",
      "anchors": [
        "Mengantisipasi hambatan, menyepakati rencana alternatif, dan menuntaskan tindak lanjut tanpa mengorbankan kualitas.",
        "Memenuhi tenggat yang disepakati atau memberi kabar lebih awal dengan langkah berikutnya.",
        "Sering baru memberi tahu tim setelah tenggat terlewat, padahal hambatan sudah diketahui sebelumnya."
      ],
      "short": true,
      "guide": ""
    },
    {
      "title": "Komunikasi dengan tim",
      "question": "Saat meminta arahan, seberapa jelas ia menjelaskan masalah, informasi yang masih kurang, dan keputusan yang dibutuhkan?",
      "anchors": [
        "Merangkum opsi dan konsekuensi dengan jelas sehingga tim dapat mengambil keputusan tepat waktu.",
        "Menjelaskan fakta yang sudah diketahui dan meminta arahan kepada orang yang tepat.",
        "Informasi atau keputusan penting berulang kali tidak jelas sehingga tim atau klien harus meminta klarifikasi lagi."
      ],
      "short": true,
      "guide": ""
    },
    {
      "title": "Komunikasi dengan klien",
      "question": "Saat meminta dokumen kepada klien, apakah ia menjelaskan dokumen yang diperlukan, tujuannya, dan batas waktu pengiriman?",
      "anchors": [
        "Menyederhanakan persoalan rumit dan memastikan klien memahami pilihannya.",
        "Menjelaskan permintaan dan tenggat dengan jelas.",
        "Klien berulang kali salah menyiapkan data akibat instruksi yang tidak jelas."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Daya tanggap",
      "question": "Saat jawaban belum tersedia, bagaimana ia merespons rekan atau klien?",
      "anchors": [
        "Mengantisipasi kebutuhan mendesak dan mengatur pengganti bila perlu.",
        "Mengonfirmasi penerimaan dan memberi kabar sesuai janji.",
        "Permintaan penting sering terabaikan selama jam kerja."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Kolaborasi dan serah terima",
      "question": "Saat pekerjaan beralih ke rekan lain, apakah penerima bisa langsung melanjutkannya berdasarkan berkas dan catatan yang diserahkan?",
      "anchors": [
        "Menyiapkan berkas yang dibutuhkan tim berikutnya dan memastikan setiap tindak lanjut memiliki penanggung jawab.",
        "Menyerahkan versi final, sumber, status, dan tindak lanjut kepada PIC yang tepat.",
        "Serah terima berulang kali tidak lengkap atau tidak jelas sehingga pekerjaan harus diulang."
      ],
      "short": true,
      "guide": ""
    },
    {
      "title": "Dampak perubahan data",
      "question": "Jika ada perubahan angka, apakah ia memeriksa laporan lain yang terdampak dan memberi tahu PIC terkait?",
      "anchors": [
        "Menelusuri seluruh hasil terkait dan memastikan koreksi konsisten.",
        "Memberi tahu PIC terkait tentang perubahan.",
        "Perubahan sering tidak diteruskan hingga tim memakai angka lama."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Belajar dan berkembang",
      "question": "Apa yang berubah setelah ia memperoleh masukan?",
      "anchors": [
        "Menguji pemahaman pada kasus berbeda dan berbagi pelajaran yang sudah diverifikasi.",
        "Menerapkan masukan pada pekerjaan berikutnya.",
        "Terus mengabaikan arahan yang sudah dipahami dan dapat diterapkan."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Keandalan dan konsistensi",
      "question": "Saat beberapa pekerjaan berjalan bersamaan, seberapa konsisten ia memenuhi komitmen?",
      "anchors": [
        "Mengatur ulang prioritas bersama tim sebelum komitmen berbenturan.",
        "Menjaga kualitas dan menepati kesepakatan.",
        "Sering perlu diingatkan untuk menyelesaikan tugas yang sudah disepakati."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Inisiatif",
      "question": "Ketika menemukan hambatan, apa yang ia lakukan tanpa menunggu instruksi?",
      "anchors": [
        "Mengantisipasi hambatan dan memulai langkah yang aman dalam kewenangannya.",
        "Menindaklanjuti hambatan atau meminta keputusan.",
        "Sering membiarkan hambatan yang diketahui tanpa memberi kabar."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Membimbing rekan",
      "question": "Setelah dibantu, apakah rekan dapat melakukan pekerjaan sejenis secara mandiri?",
      "anchors": [
        "Menjelaskan alasan dan mengecek pemahaman melalui praktik berikutnya.",
        "Memberikan arahan yang dapat diikuti.",
        "Sering mengambil alih tanpa penjelasan saat diminta membimbing."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Memberikan solusi",
      "question": "Saat melaporkan masalah, seberapa jelas ia menjelaskan pilihan penyelesaian beserta risikonya?",
      "anchors": [
        "Membandingkan opsi, risiko, dan dasar rekomendasi.",
        "Menyampaikan fakta dan mengusulkan langkah sesuai peran.",
        "Sering meneruskan masalah tanpa informasi yang sudah tersedia."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Produktivitas secara keseluruhan",
      "question": "Dengan mempertimbangkan tingkat kesulitan dan ketersediaan data, sejauh mana ia menyelesaikan pekerjaan sesuai target yang disepakati?",
      "anchors": [
        "Konsisten melampaui target tanpa mengurangi mutu.",
        "Memenuhi target sesuai ruang lingkup yang disepakati.",
        "Sering gagal memenuhi target karena faktor dalam kendalinya."
      ],
      "short": false,
      "guide": ""
    },
    {
      "title": "Kehati-hatian profesional",
      "question": "Saat menangani data klien, apakah ia memastikan dokumen hanya dibagikan kepada pihak yang berwenang?",
      "anchors": [
        "Menemukan dan memperbaiki celah akses sebelum dokumen diterima pihak yang tidak berwenang.",
        "Memeriksa penerima dan izin akses sebelum mengirim dokumen.",
        "Berulang kali membagikan dokumen tanpa memeriksa penerima meski sudah diingatkan."
      ],
      "short": true,
      "guide": ""
    },
    {
      "title": "Kreativitas dan perbaikan cara kerja",
      "question": "Ketika cara lama kurang efektif, bagaimana ia mencoba cara baru dan memastikan hasilnya tetap akurat?",
      "anchors": [
        "Membandingkan hasil sebelum dan sesudah, menjaga akurasi, lalu membagikan cara yang bisa diulang. Contoh: daftar pengecualian mengurangi pengecekan ulang tanpa melewatkan selisih.",
        "Sering menguji penyesuaian yang bermanfaat dan memeriksa hasilnya, tetapi belum memastikan cara tersebut dapat diulang oleh tim.",
        "Menyesuaikan metode dengan kebutuhan pekerjaan, mencoba pada sampel, dan memeriksa hasilnya.",
        "Kadang tetap memakai cara yang kurang efektif meski ada kesempatan mencoba alternatif. Setelah diarahkan, mulai menguji perubahan.",
        "Meski ada kesempatan dan dukungan, berulang kali memakai cara yang terbukti gagal tanpa mencoba alternatif atau meminta bantuan."
      ],
      "short": true,
      "guide": "Perbaikan kecil juga berarti. Misalnya, waktu rekonsiliasi turun dari 40 menjadi 15 menit pada sampel yang sama dan semua selisih tetap terdeteksi."
    }
  ],
  "scale": [
    "Secara konsisten melampaui standar kerja",
    "Sering melampaui standar kerja",
    "Memenuhi standar kerja",
    "Kadang belum memenuhi standar kerja",
    "Jauh di bawah standar kerja"
  ],
  "prompts": [
    "Cara baru apa yang dicoba? Apa yang berubah setelahnya?",
    "Apa yang perlu dipertahankan?",
    "Apa yang bisa ditingkatkan?",
    "Menurut Anda, apakah pembagian pekerjaan sudah adil jika dilihat dari jumlah dan tingkat kesulitan tugas?",
    "Apa satu hal yang sebaiknya tim ubah tahun depan? Bagaimana kita tahu perubahan itu berhasil?"
  ]
}
$seed$::jsonb);
