/* Read-only, annotated illustrations of dashboard controls. */
(() => {
  "use strict";
  const guides = {
    "cases-view":["Kasus Himbauan: dari surat sampai ditutup",[
      ["Tambah Himbauan","Kasus › Himbauan",[
        ["Add Case","Buka editor kasus. Di ponsel tombol ini bisa tampil sebagai +."],
        ["Wajib Pajak · No Surat · Tgl Surat · Tgl Terima","Pilih wajib pajak, lalu salin nomor surat dan kedua tanggal dari dokumen sumber. Periksa PIC yang tampil."],
        ["Simpan","Simpan baris kasus yang baru dibuat sebelum menambah tindak lanjut."]
      ],"Kasus muncul di tabel Himbauan. Pastikan nomor surat dan wajib pajaknya benar."],
      ["Buka lini masa dan catat tindak lanjut","Kasus › Himbauan › Progres",[
        ["Nomor baris ›","Buka rincian pada baris kasus yang baru dibuat."],
        ["Add a follow-up","Tulis apa yang dikerjakan, hasilnya, dan tindakan berikutnya. Contoh: Kertas kerja direkonsiliasi; minta konfirmasi dua transaksi."],
        ["Save update","Simpan catatan tindak lanjut."]
      ],"Catatan baru muncul di lini masa kasus."],
      ["Catat hasil BA","Progres › Record BA & close discussion",[
        ["Record BA & close discussion","Buka setelah menerima Berita Acara (BA) dari Account Representative (AR)."],
        ["Nomor dan tanggal BA · Jenis pajak · Masa · Jumlah","Masukkan hasil pembahasan. Tambahkan satu baris per kewajiban dan periksa totalnya."],
        ["Simpan hasil BA","Setelah disimpan, kewajiban muncul di Pembayaran & Angsuran."]
      ],"Pembahasan ditutup, tetapi kasus belum selesai."],
      ["Catat pembayaran dan periksa sisa","Payments & Instalments",[
        ["Set instalments","Jika dibayar bertahap, atur jadwal dan jumlah tiap angsuran."],
        ["Record payment","Catat pembayaran sesuai angsuran dan masukkan nomor bukti."],
        ["Verify receipt","Periksa dan verifikasi bukti. Catatan pembayaran saja tidak mengurangi saldo."]
      ],"Sisa kewajiban nol setelah semua pembayaran yang diperlukan diverifikasi."],
      ["Catat SPT pembetulan","Tax Execution",[
        ["Record revised SPT","Untuk kewajiban yang perlu pembetulan, buka tindakan ini setelah pelunasan."],
        ["Nomor dan tanggal bukti penyampaian","Ambil dari bukti penyampaian SPT pembetulan yang benar, lalu simpan."]
      ],"Bukti penyampaian terlihat pada kewajiban terkait."],
      ["Tutup Himbauan dengan SP3P2DK","Tax Execution › Penutupan",[
        ["Record SP3P2DK & close case","Setelah pembayaran dan pembetulan yang diwajibkan selesai, tunggu SP3P2DK dari AR."],
        ["Nomor dan tanggal SP3P2DK","Masukkan sesuai dokumen, periksa kembali, lalu simpan penutupan."]
      ],"Status berubah menjadi Ditutup. Untuk Pemeriksaan, penutupan mengikuti alur SPHP, bukan SP3P2DK."]
    ]],
    "my-work-view":["Tugas Saya: buat, jadwalkan, dan tautkan",[
      ["Buat tugas baru","Tugas Saya › Saat Ini",[["Add a task. Press Enter","Ketik judul yang menjelaskan hasil kerja, misalnya Rekonsiliasi dokumen SP2DK, lalu tekan Enter."]],"Tugas muncul dalam daftar aktif."],
      ["Tambahkan subtugas","Rincian tugas",[["Judul tugas","Pilih judul untuk membuka panel rincian."],["Add step","Ketik langkah, misalnya Cocokkan dokumen dengan kertas kerja, lalu tekan Enter."]],"Subtugas tampil dengan lingkaran yang belum dicentang."],
      ["Atur pengingat","Rincian tugas › Remind me",[["Remind me","Buka pemilih pengingat, pilih tanggal dan jam, lalu simpan."],["Add due date","Gunakan ini hanya bila Anda juga ingin mencatat tenggat. Tenggat berbeda dari pengingat."]],"Jadwal pengingat terlihat di panel rincian."],
      ["Tautkan ke kasus yang benar","Rincian tugas › Linked to",[["Linked to","Pilih kasus berdasarkan nama wajib pajak dan nomor surat. Periksa keduanya jika klien punya beberapa kasus."]],"Nama kasus tampil di rincian tugas. Menautkan tugas tidak menutup kasus."],
      ["Selesaikan dan lihat dampaknya","Tugas Saya → Kasus › Progres",[["Lingkaran subtugas","Centang hanya jika langkah selesai. Centang tugas utama saat seluruh tugas selesai."],["Nomor baris kasus › Lini masa","Buka kasus terkait untuk melihat entri dari pengerjaan yang ditautkan."]],"Penyelesaian tugas muncul di lini masa; status penutupan kasus tetap dikelola di Kasus."]
    ]],
    "matrix-view":["Pekerjaan Bulanan",[
      ["Pilih masa pajak","Pekerjaan Rutin › Monthly Compliance",[["Masa pajak","Pastikan bulan dan tahun sesuai bukti pekerjaan."]],"Periode yang benar muncul di lembar."],
      ["Perbarui kewajiban","Antrean aktif",[["Baris klien","Pilih klien serta jenis pajak. Perbarui progres setelah mencocokkan dokumen."]],"Periksa status pada periode yang sama."]
    ]],
    "matrix-view:annual":["Pekerjaan Tahunan",[
      ["Pilih lembar yang tepat","Pekerjaan Rutin › Annual Compliance",[["Accounting Team / Tax Team","Pilih tim, lalu pilih tahun pajak."]],"Lembar dan tahun sesuai dengan pekerjaan."],
      ["Perbarui kemajuan","Lembar tahunan",[["Admin Teknis · Data · Penyusunan","Di Akuntansi, tandai progres sesuai jenis dan bulan."],["Dokumen · Persiapan · Pelaporan dan Pembayaran","Di Pajak, perbarui tahapan untuk subjek SPT yang benar."]],"Periksa kembali status dan bukti sebelum menandai selesai."]
    ]],
    "client-management-view":["Klien: cari sebelum menambah",[
      ["Cek daftar klien","Klien › Klien Aktif",[["Cari klien","Cari nama, kode, atau NPWP untuk menghindari duplikasi. Periksa kategori lain jika belum ketemu."]],"Pastikan tidak ada catatan yang sudah cocok."],
      ["Isi data klien","Klien › New Client",[["+ New Client","Isi identitas dan tanggal mulai perikatan, lalu simpan setelah diperiksa."]],"Verifikasi klien tampil di kategori yang tepat."]
    ]],
    "dashboard-view":["Manajemen: tinjau pekerjaan tim",[
      ["Buka ikhtisar","Manajemen › KPI Overview",[["KPI Overview","Periksa periode dan indikator utama sebelum menyimpulkan kemajuan."]],"Bandingkan data pada periode yang sama."],
      ["Tentukan tindak lanjut","Manajemen › Laporan bulanan",[["Laporan bulanan","Telaah pekerjaan yang belum selesai dan kegiatan PIC sebelum membuat tindak lanjut."]],"Pisahkan pekerjaan yang menunggu klien dari pekerjaan yang harus dikejar tim."]
    ]],
    "dashboard-view:review":["Evaluasi Tim",[
      ["Simpan versi","Manajemen › Team Review",[["Simpan versi","Periksa pertanyaan dan panduan nilai sebelum menyimpan. Siklus lama tetap memakai versi sebelumnya."]],"Versi baru tampil di editor."],
      ["Jalankan uji coba","Kelola evaluasi",[["Buat test pribadi","Uji dengan akun sendiri sebelum membuka evaluasi untuk tim. Setelah menutup siklus, simpan telaah sebelum merilis."]],"Periksa undangan dan ringkasan pribadi melalui Notifikasi."]
    ]],
    "allocation-view":["Alokasi PIC",[
      ["Periksa tahun dan saringan","Alokasi",[["Allocation year","Pilih tahun alokasi yang ingin diperbarui."],["Filter by Next PIC","Centang hanya jika ingin menyaring PIC usulan, bukan PIC saat ini."]],"Tahun dan cakupan klien terlihat benar."],
      ["Tinjau perubahan","Alokasi › Usulan",[["Next PIC","Pilih PIC berikutnya. Tinjau simulasi jumlah klien sebelum menyimpan."],["Apply PIC Update","Terapkan hanya setelah usulan disetujui."]],"Periksa PIC yang tersimpan untuk tahun tersebut."]
    ]],
    "profile-view":["Profil dan cakupan kerja",[
      ["Periksa klien Anda","Profil › Client List",[["Client List","Buka daftar klien dalam cakupan Anda. Gunakan pencarian untuk memeriksa penugasan."]],"Pastikan data yang dimaksud sesuai dengan klien yang dicari."],
      ["Buka notifikasi lama","Profil › Notification History",[["Notification History","Buka kembali pemberitahuan yang sudah dibaca dan gunakan tombol tindakannya bila masih diperlukan."]],"Pemberitahuan lama dapat dibuka tanpa menunggu notifikasi baru."]
    ]],
    "announcement-view":["Notifikasi",[
      ["Baca pemberitahuan","Pusat Notifikasi",[["Kartu notifikasi","Baca judul dan tindakan. Undangan evaluasi akan membuka kuesioner di dalam dashboard."]],"Pemberitahuan ditandai dibaca setelah dibuka."],
      ["Temukan kembali pemberitahuan","Pusat Notifikasi › History",[["History","Buka riwayat jika Anda perlu mencari undangan atau hasil evaluasi yang sudah dibaca."]],"Gunakan tombol tindakan pada pemberitahuan yang tepat."]
    ]],
    "client-view":["Ringkasan Klien",[
      ["Verifikasi klien","Ringkasan Klien",[["Identitas dan PIC","Cocokkan nama, kode, dan penanggung jawab sebelum membaca riwayat pekerjaan."]],"Pastikan Anda membuka klien yang benar."],
      ["Telusuri pekerjaan","Ringkasan Klien › Pekerjaan terkait",[["Daftar pekerjaan","Periksa pekerjaan bulanan, tahunan, atau kasus yang masih membutuhkan tindak lanjut."]],"Gunakan modul terkait untuk mencatat pembaruan."]
    ]]
  };

  const getGuide = (view,topic) => guides[view + ":" + topic] || guides[view];
  const direct = {
    "cases-view":[
      "Di tab Himbauan, klik Add Case.",
      "Isi wajib pajak, nomor surat, tanggal surat, dan tanggal terima.",
      "Simpan baris baru.",
      "Klik nomor baris untuk membuka Progres.",
      "Tulis tindakan, hasil, dan langkah berikutnya.",
      "Klik Save update untuk mencatatnya di lini masa.",
      "Klik Record BA & close discussion setelah menerima BA.",
      "Isi nomor dan tanggal BA, jenis pajak, masa, dan jumlah terutang.",
      "Simpan BA agar kewajiban muncul di Pembayaran & Angsuran.",
      "Jika pembayaran bertahap, isi jadwal dan jumlah di Set instalments.",
      "Klik Record payment dan catat nomor bukti pembayaran.",
      "Verifikasi bukti dengan Verify receipt. Periksa sampai saldo nol.",
      "Klik Record revised SPT jika pembetulan diperlukan.",
      "Isi nomor dan tanggal bukti penyampaian SPT pembetulan, lalu simpan.",
      "Klik Record SP3P2DK & close case setelah syarat penutupan terpenuhi.",
      "Isi nomor dan tanggal SP3P2DK, lalu simpan. Status menjadi Ditutup."
    ],
    "my-work-view":[
      "Ketik judul tugas di kolom ini, lalu tekan Enter.",
      "Klik judul tugas untuk membuka rincian.",
      "Klik Add step, ketik subtugas, lalu tekan Enter.",
      "Klik Remind me, pilih tanggal dan jam, lalu simpan.",
      "Gunakan Add due date jika tugas juga punya tenggat.",
      "Di Linked to, pilih kasus berdasarkan nama dan nomor surat.",
      "Centang langkah yang selesai. Centang tugas utama jika seluruh pekerjaan selesai.",
      "Buka Progres kasus terkait. Entri tugas muncul di lini masa; kasus tetap terbuka."
    ]
  };
  let dialog;

  function illustration(path,label) {
    const svgText = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    const lines = label.split(" ").reduce((rows,word) => {
      if (!rows.length || (rows.at(-1) + " " + word).length > 33) rows.push(word);
      else rows[rows.length - 1] += " " + word;
      return rows;
    },[]);
    const height = Math.max(48,lines.length * 26 + 18);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 238" font-family="Segoe UI,Arial,sans-serif">
      <rect width="540" height="238" rx="16" fill="#e8efed"/>
      <rect x="16" y="16" width="508" height="206" rx="13" fill="#203239"/>
      <rect x="28" y="27" width="484" height="33" rx="7" fill="#31484f"/>
      <text x="42" y="49" font-size="15" font-weight="650" fill="#edf5f6">${svgText(path)}</text>
      <path d="M48 83h125m-125 114h201m-201-15h116" stroke="#547075" stroke-width="7" stroke-linecap="round"/>
      <rect x="42" y="96" width="415" height="${height}" rx="9" fill="#fff" stroke="#48bbca" stroke-width="4"/>
      <text fill="#142c35" font-size="19" font-weight="700">${lines.map((line,i) => `<tspan x="56" y="${124 + i * 26}">${svgText(line)}</tspan>`).join("")}</text>
      <circle cx="484" cy="121" r="19" fill="#1769d1"/>
      <path d="M493 121h-17m0 0 6-6m-6 6 6 6" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function el(tag,label,parent) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    parent.append(node);
    return node;
  }

  function open(view,topic,returnTo,spotlight) {
    const guide = getGuide(view,topic);
    if (!guide || dialog) return;
    const [title,sections] = guide;
    const slides = sections.flatMap(([,path,controls]) => controls.map(([label,hint]) => [path,label,hint]));
    let index = 0;
    let narration;
    dialog = el("dialog","",document.body);
    dialog.className = "workspace-practice";
    dialog.lang = "id";
    dialog.setAttribute("aria-labelledby","practice-title");
    const header = el("header","",dialog);
    el("h2",title,header).id = "practice-title";
    let afterClose;
    function finish() {
      if (typeof dialog.close === "function") dialog.close();
      else cleanup();
    }
    function cleanup() { narration?.reset(); dialog?.remove(); dialog = null; if (afterClose) afterClose(); else returnTo?.focus(); }
    function control(label,parent,action,primary = false,icon) {
      const button = el("button",label,parent);
      button.type = "button"; button.className = primary ? "solid-btn" : "ghost-btn";
      if (icon) window.WorkspaceGuideAudio?.icon(button,icon,label);
      button.onclick = action; return button;
    }
    const tools = el("div","",header);
    tools.className = "illustration-toolbar";
    if (spotlight) control("Sorot menu",tools,() => { afterClose = spotlight; finish(); },false,"focus");
    control("Tutup",tools,finish,false,"close");
    dialog.addEventListener("close",cleanup,{once:true});
    const body = el("section","",dialog);
    body.className = "practice-workspace";
    function draw() {
      narration?.reset();
      body.replaceChildren();
      const [path,label,hint] = slides[index];
      const instruction = direct[view]?.[index] || hint;
      el("p","LANGKAH " + (index + 1) + " DARI " + slides.length,body).className = "workspace-guide-progress";
      const headline = el("h3",label,body);
      headline.tabIndex = -1;
      const figure = el("figure","",body);
      figure.className = "guide-illustration";
      const img = el("img","",figure);
      img.src = illustration(path,label);
      img.alt = path + ". Kontrol yang disorot: " + label + ".";
      el("figcaption",instruction,figure);
      const nav = el("div","",body); nav.className = "illustration-toolbar illustration-footer";
      control("Sebelumnya",nav,() => { index--; draw(); },false,"left").disabled = index === 0;
      const audio = el("div","",nav); audio.className = "workspace-guide-audio";
      narration = window.WorkspaceGuideAudio?.attach(audio,() => instruction);
      control(index === slides.length - 1 ? "Selesai" : "Berikutnya",nav,() => {
        if (index === slides.length - 1) finish(); else { index++; draw(); }
      },true,index === slides.length - 1 ? "check" : "right");
      headline.focus({preventScroll:true});
      narration?.play();
    }
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
    draw();
  }

  window.WorkspacePractice = { has:(view,topic) => Boolean(getGuide(view,topic)),open };
})();
