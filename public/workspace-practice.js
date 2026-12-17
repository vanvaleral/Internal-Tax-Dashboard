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
  let dialog;

  function el(tag,label,parent) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    parent.append(node);
    return node;
  }

  function open(view,topic,returnTo) {
    const guide = getGuide(view,topic);
    if (!guide || dialog) return;
    const [title,slides] = guide;
    let index = 0;
    let narration;
    dialog = el("dialog","",document.body);
    dialog.className = "workspace-practice";
    dialog.lang = "id";
    dialog.setAttribute("aria-labelledby","practice-title");
    const header = el("header","",dialog);
    el("h2",title,header).id = "practice-title";
    function finish() {
      if (typeof dialog.close === "function") dialog.close();
      else cleanup();
    }
    function cleanup() { narration?.reset(); dialog?.remove(); dialog = null; returnTo?.focus(); }
    function control(label,parent,action,primary = false) {
      const button = el("button",label,parent);
      button.type = "button"; button.className = primary ? "solid-btn" : "ghost-btn";
      button.onclick = action; return button;
    }
    control("Tutup",header,finish);
    dialog.addEventListener("close",cleanup,{once:true});
    const body = el("section","",dialog);
    body.className = "practice-workspace";
    function draw() {
      narration?.reset();
      body.replaceChildren();
      const [heading,path,controls,confirmation] = slides[index];
      el("p","LANGKAH " + (index + 1) + " DARI " + slides.length,body).className = "workspace-guide-progress";
      const headline = el("h3",heading,body);
      headline.tabIndex = -1;
      const figure = el("figure","",body);
      figure.className = "guide-illustration";
      el("figcaption",path,figure);
      const list = el("ol","",figure);
      for (const [label,hint] of controls) {
        const item = el("li","",list);
        el("strong",label,item).className = "illustration-control";
        el("p",hint,item);
      }
      el("p","Yang perlu terlihat: " + confirmation,body).className = "practice-evidence";
      el("p","Ilustrasi kontrol dashboard, bukan formulir. Letak tombol bisa berbeda di ponsel.",body).className = "practice-note";
      const audio = el("div","",body); audio.className = "workspace-guide-audio";
      narration = window.WorkspaceGuideAudio?.attach(audio,() =>
        [heading,path,...controls.flat(), "Yang perlu terlihat",confirmation].join(". "));
      const nav = el("div","",body); nav.className = "workspace-guide-actions";
      control("Sebelumnya",nav,() => { index--; draw(); }).disabled = index === 0;
      control(index === slides.length - 1 ? "Selesai" : "Berikutnya",nav,() => {
        if (index === slides.length - 1) finish(); else { index++; draw(); }
      },true);
      headline.focus({preventScroll:true});
      narration?.play();
    }
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
    draw();
  }

  window.WorkspacePractice = { has:(view,topic) => Boolean(getGuide(view,topic)),open };
})();
