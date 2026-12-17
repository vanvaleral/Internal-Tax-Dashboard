/* Practice lessons are local simulations. Never attach network or persistence here. */
(() => {
  "use strict";
  const fictionalClient = "PT Contoh Latihan";
  const progress = (state,text) => state.timeline.push(text);
  const cases = {
    title:"Kasus: dari surat sampai ditutup", evidence:"Lini masa kasus",
    steps:[
      ["Tambah Himbauan","Pilih Himbauan, lalu isi wajib pajak dan informasi surat sesuai dokumen. Pastikan tanggal dan nomor surat tidak tertukar.",
        [["client","Wajib pajak",fictionalClient],["letter","Nomor surat","LATIHAN/SP2DK/001"],["date","Tanggal surat","2026-12-01","date"],["received","Tanggal diterima","2026-12-03","date"]],
        "Simpan kasus contoh",(s,f) => { s.record = f.client; s.stage = "Dalam proses"; progress(s,"Himbauan dicatat: " + f.letter + ". Diterima " + f.received + "."); }],
      ["Catat tindak lanjut","Buka rincian dari nomor baris, lalu gunakan bagian Progres. Tulis apa yang sudah dilakukan dan tindakan berikutnya.",
        [["note","Catatan tindak lanjut","Kertas kerja direkonsiliasi. Minta konfirmasi dua transaksi dari klien."]],
        "Tambah tindak lanjut",(s,f) => progress(s,f.note)],
      ["Catat BA dan kewajiban","Gunakan BA yang diterima dari AR untuk mencatat hasil pembahasan dan setiap jenis pajak yang harus dibayar. Menutup pembahasan belum berarti kasus selesai.",
        [["ba","Nomor BA","LATIHAN/BA/001"],["tax","Jenis pajak","PPh Pasal 29"],["due","Jumlah terutang (Rp)","1000000","amount"]],
        "Catat BA",(s,f) => { s.balance = Number(f.due); s.stage = "Menunggu pembayaran"; progress(s,f.ba + " · " + f.tax + " · " + rupiah(s.balance) + " terutang."); }],
      ["Catat dan verifikasi pembayaran","Buka Pembayaran & Angsuran. Jika klien membayar bertahap, catat sesuai jadwal. Dalam latihan ini, pembayaran dilakukan sekaligus. Hanya bukti yang sudah diverifikasi mengurangi saldo.",
        [["proof","Nomor bukti pembayaran","LATIHAN/BAYAR/001"]],
        "Verifikasi pelunasan contoh",(s,f) => { s.balance = 0; s.stage = "Pembetulan SPT diperlukan"; progress(s,"Pembayaran diverifikasi: " + f.proof + ". Sisa kewajiban Rp0."); }],
      ["Catat pembetulan SPT","Untuk kasus ini, pembetulan SPT diperlukan. Setelah pembayaran diverifikasi, catat nomor bukti penyampaian SPT pembetulan.",
        [["receipt","Nomor bukti penyampaian","LATIHAN/BPE/001"]],
        "Catat pembetulan",(s,f) => { s.stage = "Menunggu SP3P2DK"; progress(s,"SPT pembetulan disampaikan: " + f.receipt + "."); }],
      ["Tutup kasus","Masukkan nomor dan tanggal SP3P2DK setelah diterbitkan AR. Jangan tutup kasus hanya karena BA sudah dicatat.",
        [["closing","Nomor SP3P2DK","LATIHAN/SP3P2DK/001"],["closedOn","Tanggal SP3P2DK","2026-12-16","date"]],
        "Tutup kasus contoh",(s,f) => { s.stage = "Ditutup"; progress(s,"Kasus ditutup: " + f.closing + " (" + f.closedOn + ")."); }]
    ]
  };
  const work = {
    title:"Tugas Saya: dari tugas ke lini masa kasus", record:fictionalClient, evidence:"Lini masa kasus terkait",
    steps:[
      ["Buat tugas","Ketik judul tugas pada kolom tambah tugas dan tekan Enter. Gunakan judul yang menjelaskan hasil yang akan diselesaikan.",
        [["task","Judul tugas","Rekonsiliasi dokumen SP2DK"]],
        "Tambah tugas",(s,f) => { s.task = f.task; s.stage = "Tugas aktif"; }],
      ["Tambah subtugas","Buka rincian tugas, pilih Tambah langkah, ketik langkahnya, lalu tekan Enter. Langkah belum selesai hanya karena sudah ditambahkan.",
        [["subtask","Judul subtugas","Cocokkan dokumen dengan kertas kerja"]],
        "Tambah subtugas",(s,f) => { s.subtask = f.subtask; }],
      ["Atur pengingat","Pilih Ingatkan saya dan isi tanggal serta jam. Pengingat berbeda dari tenggat. Latihan tidak mengirim notifikasi atau menjadwalkan pengingat asli.",
        [["reminder","Tanggal dan jam contoh","2026-12-18T09:00","datetime-local"]],
        "Simpan pengingat contoh",(s,f) => { s.reminder = f.reminder.replace("T"," · "); }],
      ["Tautkan ke kasus","Di rincian tugas, pilih kasus yang sesuai pada kolom Tertaut ke. Periksa nama wajib pajak dan nomor surat. Menautkan tugas tidak mengubah status kasus menjadi selesai.",
        [["case","Kasus tujuan","Himbauan · " + fictionalClient + " · LATIHAN/SP2DK/001","choice"]],
        "Tautkan tugas",(s,f) => { s.link = f.case; }],
      ["Selesaikan subtugas","Centang lingkaran di samping langkah yang sudah dikerjakan. Karena tugas ini ditautkan, penyelesaian langkah terlihat sebagai progres di lini masa kasus.",
        [],"Centang subtugas",(s) => { s.subtaskDone = true; progress(s,"Subtugas selesai · " + s.subtask); }],
      ["Selesaikan tugas utama","Centang tugas utama setelah seluruh pekerjaannya selesai. Lihat entri baru di lini masa kasus. Kasus sendiri tetap terbuka sampai tahapan penutupannya selesai.",
        [],"Selesaikan tugas utama",(s) => { s.stage = "Tugas selesai · Kasus tetap terbuka"; progress(s,"Tugas selesai · " + s.task); }]
    ]
  };
  const simple = (title, steps) => ({title,evidence:"Hasil latihan",steps:steps.map(([label,hint,fields,action,result]) =>
    [label,hint,fields,action,(s,f) => { s.stage = label; progress(s,typeof result === "function" ? result(f) : result); }])});
  const lessons = {
    "cases-view":cases,
    "my-work-view":work,
    "matrix-view":simple("Pekerjaan Bulanan: perbarui satu kewajiban",[
      ["Pilih masa pajak","Periksa masa dan tahun pajak sebelum membuka lembar klien.",[["month","Masa pajak","November 2026","choice"]],"Buka periode",f => f.month + " dibuka."],
      ["Perbarui kewajiban","Cocokkan klien dan kewajiban dengan bukti pekerjaan sebelum mencatat progres.",[["tax","Kewajiban contoh","PPh 21","choice"]],"Catat progres",f => f.tax + " dicatat untuk klien contoh. Periode lain tidak berubah."]
    ]),
    "matrix-view:annual":simple("Pekerjaan Tahunan: perbarui progres akuntansi",[
      ["Pilih tahun pajak","Periksa tahun pajak dan tim sebelum membuka lembar tahunan.",[["year","Tahun pajak contoh","2025","choice"]],"Buka lembar",f => "Lembar Akuntansi " + f.year + " dibuka."],
      ["Catat data yang diterima","Tandai data bulan yang sudah diterima. Penandaan ini tidak otomatis berarti laporan selesai disusun.",[["month","Bulan diterima","Januari","choice"]],"Tandai data diterima",f => "Data " + f.month + " diterima. Penyusunan tidak berubah."]
    ]),
    "client-management-view":simple("Klien: cari sebelum menambah",[
      ["Periksa daftar klien","Cari nama atau kode untuk menghindari duplikasi.",[["find","Nama atau kode contoh","PT Contoh Baru"]],"Cari klien contoh","Tidak ada klien yang cocok dalam data latihan."],
      ["Isi data klien","Buka tambah klien. Periksa identitas dan tanggal mulai perikatan sebelum menyimpan.",[["name","Nama klien","PT Contoh Baru"],["date","Tanggal mulai perikatan","2026-12-01","date"]],"Simpan klien contoh",f => f.name + " muncul di daftar klien contoh."]
    ]),
    "dashboard-view":simple("Manajemen: tinjau pekerjaan tim",[
      ["Pilih periode laporan","Gunakan periode yang sama saat membandingkan progres dan kegiatan PIC.",[["period","Periode contoh","November 2026","choice"]],"Tampilkan ringkasan","KPI contoh: 3 pekerjaan terbuka, 1 perlu tindak lanjut."],
      ["Tentukan tindak lanjut","Periksa hambatan yang belum dijawab sebelum meminta pembaruan kepada PIC.",[["note","Catatan tindak lanjut contoh","Konfirmasi dokumen yang belum diterima."]],"Catat tindak lanjut",f => f.note]
    ]),
    "dashboard-view:review":simple("Evaluasi Tim: siapkan siklus test",[
      ["Pilih versi kuesioner","Pertanyaan yang disimpan menjadi versi baru. Siklus yang sudah dibuka tetap memakai versi sebelumnya.",[["version","Versi kuesioner contoh","Versi latihan","choice"]],"Pilih versi","Versi latihan dipilih."],
      ["Buat test pribadi","Test pribadi hanya bisa diisi oleh pembuat. Jangan pilih evaluasi tim untuk mencoba pertama kali.",[["title","Nama test","Evaluasi latihan"]],"Buat test contoh",f => f.title + " siap diisi. Tidak ada pemberitahuan asli yang dikirim."]
    ]),
    "allocation-view":simple("Alokasi PIC: bedakan usulan dan perubahan",[
      ["Pilih tahun alokasi","Pastikan tahun alokasi sesuai sebelum membuat usulan.",[["year","Tahun contoh","2027","choice"]],"Buka alokasi","PIC saat ini tetap tercatat."],
      ["Siapkan dan periksa usulan","Pilih PIC berikutnya. Periksa perubahan sebelum menekan Terapkan perubahan PIC dalam aplikasi asli.",[["pic","PIC berikutnya","PIC Latihan B","choice"]],"Tinjau usulan",f => f.pic + " masuk usulan. Belum diterapkan."]
    ]),
    "profile-view":simple("Profil: lihat klien dalam cakupan Anda",[
      ["Buka daftar klien","Di Profil, buka Daftar Klien untuk melihat klien dalam cakupan Anda.",[],"Buka daftar contoh","Daftar klien aktif contoh tersedia."],
      ["Cari klien","Cari berdasarkan nama untuk memeriksa penugasan yang tampil.",[["client","Nama contoh",fictionalClient]],"Cari",f => f.client + " ditemukan dalam data latihan."]
    ]),
    "announcement-view":simple("Notifikasi: dari pemberitahuan ke tindakan",[
      ["Baca pemberitahuan","Periksa judul dan tindakan yang diminta sebelum membuka rincian.",[],"Buka undangan contoh","Undangan contoh dibuka dan ditandai dibaca."],
      ["Temukan kembali pemberitahuan","Pemberitahuan yang sudah dibaca dapat dibuka kembali dari Riwayat Notifikasi.",[],"Buka riwayat contoh","Undangan contoh tampil dalam riwayat pemberitahuan."]
    ]),
    "client-view":simple("Ringkasan Klien: periksa identitas dan pekerjaan",[
      ["Periksa identitas","Pastikan nama dan kode klien sesuai sebelum memeriksa pekerjaan.",[["client","Klien contoh",fictionalClient,"choice"]],"Pilih klien",f => f.client + " dipilih."],
      ["Periksa pekerjaan terkait","Gunakan status dan riwayat pekerjaan untuk menentukan apa yang masih perlu ditindaklanjuti.",[],"Lihat ringkasan contoh","Contoh: satu kewajiban bulanan selesai dan satu kasus masih terbuka."]
    ])
  };
  const rupiah = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);
  const getLesson = (view,topic) => lessons[view + ":" + topic] || lessons[view];
  let dialog;

  function el(tag,label = "",parent) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    parent?.append(node);
    return node;
  }
  function button(label,parent,action) {
    const node = el("button",label,parent);
    node.type = "button"; node.className = "ghost-btn"; node.onclick = action;
    return node;
  }

  function open(view,topic,returnTo) {
    const lesson = getLesson(view,topic);
    if (!lesson || dialog?.open) return;
    let step, state;
    dialog = el("dialog","",document.body);
    dialog.className = "workspace-practice";
    dialog.lang = "id";
    dialog.setAttribute("aria-labelledby","practice-title");
    const header = el("header","",dialog);
    const intro = el("div","",header);
    el("p","MODE LATIHAN",intro).className = "workspace-guide-progress";
    el("h2",lesson.title,intro).id = "practice-title";
    button("Tutup latihan",header,finish);
    const workspace = el("div","",dialog); workspace.className = "practice-workspace";
    const formSide = el("section","",workspace);
    const evidence = el("section","",workspace); evidence.className = "practice-evidence";
    evidence.setAttribute("aria-live","polite");
    const cleanup = () => { dialog?.remove(); dialog = null; returnTo?.focus(); };
    function finish() {
      if (typeof dialog.close === "function") dialog.close(); else cleanup();
    }
    dialog.addEventListener("close",cleanup,{once:true});
    function reset() {
      step = 0;
      state = {record:lesson.record || "",stage:"Belum dimulai",timeline:[]};
      draw();
    }

    function draw() {
      formSide.replaceChildren();
      evidence.replaceChildren();
      const done = step === lesson.steps.length;
      el("p",done ? "LATIHAN SELESAI" : "LANGKAH " + (step + 1) + " DARI " + lesson.steps.length,formSide).className = "workspace-guide-progress";
      const heading = el("h3",done ? "Anda sudah menyelesaikan latihan" : lesson.steps[step][0],formSide);
      heading.tabIndex = -1;
      el("p","Data fiktif. Tidak ada perubahan, pengingat, atau notifikasi yang dikirim ke sistem.",formSide).className = "practice-note";
      if (done) {
        button("Ulangi latihan",formSide,reset);
        button("Kembali ke dashboard",formSide,finish);
      } else {
        const [,hint,fields,action,apply] = lesson.steps[step];
        el("p",hint,formSide);
        const form = el("form","",formSide);
        for (const [name,label,value,kind] of fields) {
          const wrapper = el("label",label,form);
          const input = el(kind === "choice" ? "select" : "input","",wrapper);
          input.name = name; input.required = true;
          if (kind === "choice") el("option",value,input).value = value;
          else { input.type = kind === "amount" ? "number" : kind || "text"; input.maxLength = 180; }
          if (kind === "amount") input.min = "1";
          input.value = state.values?.[name] ?? value;
        }
        const submit = el("button",action,form);
        submit.type = "submit"; submit.className = "solid-btn";
        form.onsubmit = event => {
          event.preventDefault();
          if (!form.reportValidity()) return;
          state.values ||= {};
          const values = Object.fromEntries([...new FormData(form)].map(([name,value]) => [name,String(value).trim()]));
          for (const input of form.elements) if (input.name && !values[input.name]) {
            input.focus();
            el("p","Lengkapi kolom sebelum melanjutkan.",form).setAttribute("role","alert");
            return;
          }
          Object.assign(state.values,values);
          apply(state,values);
          step++; draw();
        };
      }
      el("h3","Catatan latihan",evidence);
      el("p",state.stage,evidence).className = "practice-status";
      if (state.record) el("p","Kasus: " + state.record,evidence);
      if (state.task) el("p","Tugas: " + state.task,evidence);
      if (state.subtask) el("p",(state.subtaskDone ? "Selesai: " : "Subtugas: ") + state.subtask,evidence);
      if (state.reminder) el("p","Pengingat contoh: " + state.reminder,evidence);
      if (state.link) el("p","Tertaut: " + state.link,evidence);
      if (state.balance !== undefined) el("p","Sisa kewajiban: " + rupiah(state.balance),evidence);
      el("h4",lesson.evidence,evidence);
      if (!state.timeline.length) el("p","Belum ada pembaruan.",evidence).className = "practice-note";
      else {
        const log = el("ol","",evidence);
        for (const item of state.timeline) el("li",item,log);
      }
      heading.focus({preventScroll:true});
    }
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
    reset();
  }

  window.WorkspacePractice = { has:(view,topic) => Boolean(getLesson(view,topic)),open };
})();
