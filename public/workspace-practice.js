/* Read-only screenshots and illustrations of dashboard controls. */
(() => {
  "use strict";
  const guides = {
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

  const photoGuides = {
    "cases-view":["Kasus Himbauan: dari surat sampai ditutup",[
      ["Add Case","Di tab Himbauan, klik Add Case.","cases-button"],
      ["Isi baris kasus","Pilih wajib pajak, lalu isi nomor surat, tanggal surat, dan tanggal terima.","cases-add"],
      ["Add a follow-up","Klik nomor baris. Tulis hasil kerja dan langkah berikutnya, lalu simpan ke lini masa.","cases-progress"],
      ["Record BA & close discussion","Isi nomor, tanggal, dan hasil BA. Catat jenis pajak, masa, serta jumlah terutang sebelum menyimpan.","cases-ba"],
      ["Record payment","Untuk cicilan, atur Set instalments dulu. Masukkan satu NTPN per baris atau tempel dari Excel, periksa sisa, lalu klik Save all.","cases-payment"],
      ["Record revised SPT","Jika perlu pembetulan, isi nomor dan tanggal bukti penyampaian untuk masa yang dibetulkan.","cases-revision"],
      ["Record SP3P2DK & close case","Setelah pembayaran dan pembetulan selesai, isi nomor serta tanggal SP3P2DK, lalu konfirmasi penutupan.","cases-close"]
    ]],
    "my-work-view":["Tugas Saya: buat, jadwalkan, dan tautkan",[
      ["Tambah tugas","Ketik judul tugas di kolom bawah, lalu tekan Enter.","work-add"],
      ["Add step","Klik judul tugas, pilih Add step, ketik subtugas, lalu tekan Enter.","work-step"],
      ["Remind me","Pilih tanggal dan jam, lalu simpan pengingat. Gunakan Add due date untuk tenggat tugas.","work-remind"],
      ["Linked to","Pilih kasus berdasarkan nama wajib pajak dan nomor surat.","work-link"],
      ["Lini masa kasus","Centang subtugas atau tugas utama yang sudah selesai, lalu buka Progres kasus terkait untuk melihat catatannya.","work-complete"]
    ]],
    "matrix-view":["Pekerjaan Bulanan",[
      ["Pilih masa pajak","Pilih bulan dan tahun. Klik Generate Month bila antrean untuk masa tersebut belum dibuat.","ops-month"],
      ["Perbarui kewajiban","Di Active Queue, cocokkan periode, klien, dan kolom pajak. Gunakan Edit Mode untuk memperbarui progres.","ops-queue"]
    ]],
    "matrix-view:annual":["Pekerjaan Tahunan",[
      ["Pilih tim","Di Annual Compliance, pilih Accounting Team atau Tax Team, lalu periksa tahun pajak pada lembar.","ops-team"],
      ["Progres Akuntansi","Klik bilah Admin teknis, Data, atau Penyusunan, lalu geser sesuai jumlah bulan yang selesai.","ops-accounting"],
      ["Daftar cek Pajak","Pilih Documents, Preparation, atau Filing & Payment untuk mencentang tahapan subjek SPT yang benar.","ops-tax"]
    ]]
  };
  const getPhotoGuide = (view,topic) => photoGuides[view + ":" + topic] || photoGuides[view];
  const getGuide = (view,topic) => getPhotoGuide(view,topic) || guides[view + ":" + topic] || guides[view];
  const overviewTitle = "Kenali menu Tax Dashboard";
  const overview = [
    ["matrix-view","Operations","Untuk pekerjaan rutin. Pekerjaan Bulanan memantau kewajiban, pembayaran, pelaporan, dan klaim. Pekerjaan Tahunan punya lembar terpisah untuk tim Akuntansi dan Pajak.","overview-operations"],
    ["cases-view","Cases","Untuk kasus yang tidak rutin. Catat Himbauan atau Pemeriksaan dan tindak lanjutnya. Gunakan SKP & STP untuk ketetapan dan tagihan, serta Penalty Removal untuk memantau pengurangan sanksi.","overview-cases"],
    ["my-work-view","My Work","Untuk mengatur tugas harian, subtugas, tenggat, dan pengingat. Tautkan tugas ke kasus jika hasilnya perlu tercatat di lini masa kasus.","work-add"],
    ["client-management-view","Clients","Untuk mencari dan mengelola data induk klien. Cek kategori Kontrak, On Demand, Free of Charge, atau Inactive. Proposal dan pemantauan kontrak juga ada di sini.","overview-clients"],
    ["dashboard-view","Management","Untuk memantau KPI, pertumbuhan klien, portofolio, dan laporan tim. Sesuai hak akses, gunakan juga PIC Access dan PIC Features, Structure, User Activity, Team Review, Recognition, atau Notifications.","overview-management"],
    ["allocation-view","Allocation","Untuk melihat pembagian klien per PIC dan membandingkan penugasan saat ini dengan usulan. Draf Next PIC belum mengubah penugasan; pengguna berwenang dapat menerapkannya.","overview-allocation"],
    ["profile-view","Profile","Untuk melihat profil dan cakupan kerja Anda. Client List menampilkan klien dalam cakupan Anda. Notification History membuka kembali pemberitahuan lama.","overview-profile"],
    ["announcement-view","Pusat Notifikasi","Untuk membaca pengingat, pemberitahuan, dan undangan. Buka dari tombol Notification di bagian atas, atau Alerts di ponsel jika tersedia.","overview-notifications"],
    ["settings","Pengaturan","Buka ikon roda gigi untuk mengubah bahasa, tema, dan pengaturan notifikasi. Panduan Semua Menu tetap bisa dibuka dari sini meski tombol mengambang disembunyikan.","overview-settings"]
  ];
  const overviewSlides = available => overview.filter(([view]) => view === "settings" || !available || available.includes(view))
    .map(([,label,hint,file]) => [overviewTitle,label,hint,file]);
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

  function open(view,topic,returnTo,spotlight,{general = false,availableMenus} = {}) {
    const guide = getGuide(view,topic);
    if (dialog || !guide && !general) return;
    const [title,sections] = guide || ["",[]];
    const localSlides = getPhotoGuide(view,topic)
      ? sections.map(([label,hint,file]) => [title,label,hint,file])
      : sections.flatMap(([,path,controls]) => controls.map(([label,hint]) => [path,label,hint]));
    const allSlides = overviewSlides(availableMenus);
    let index = 0;
    let narration;
    dialog = el("dialog","",document.body);
    dialog.className = "workspace-practice";
    dialog.lang = "id";
    dialog.setAttribute("aria-labelledby","practice-title");
    const header = el("header","",dialog);
    const heading = el("h2","",header);
    heading.id = "practice-title";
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
    const focus = spotlight && control("Sorot menu",tools,() => { afterClose = spotlight; finish(); },false,"focus");
    control("Tutup",tools,finish,false,"close");
    dialog.addEventListener("close",cleanup,{once:true});
    const body = el("section","",dialog);
    body.className = "practice-workspace";
    const modes = el("div","",body);
    modes.className = "practice-guide-modes";
    modes.setAttribute("role","group");
    modes.setAttribute("aria-label","Jenis panduan");
    const menuButton = guide && control("Menu ini",modes,() => { if (general) { general = false; index = 0; draw(); } });
    const allButton = control("Semua menu",modes,() => { if (!general) { general = true; index = 0; draw(); } });
    const picker = el("select","",modes);
    picker.setAttribute("aria-label","Pilih menu dalam panduan");
    allSlides.forEach(([,label],i) => { const option = el("option",label,picker); option.value = String(i); });
    picker.onchange = () => { index = Number(picker.value); draw(false); };
    const slide = el("div","",body);
    function draw(focusHeading = true) {
      narration?.reset();
      const slides = general ? allSlides : localSlides;
      heading.textContent = general ? overviewTitle : title;
      if (menuButton) menuButton.setAttribute("aria-pressed",String(!general));
      allButton.setAttribute("aria-pressed",String(general));
      picker.hidden = !general;
      picker.value = String(index);
      if (focus) focus.hidden = general;
      slide.replaceChildren();
      const [path,label,instruction,file] = slides[index];
      el("p",(general ? "MENU " : "LANGKAH ") + (index + 1) + " DARI " + slides.length,slide).className = "workspace-guide-progress";
      const headline = el("h3",label,slide);
      headline.tabIndex = -1;
      const figure = el("figure","",slide);
      figure.className = file ? "guide-illustration guide-screenshot" : "guide-illustration";
      const img = el("img","",figure);
      img.src = file ? "./guide-screens/" + file + ".jpg" : illustration(path,label);
      img.alt = path + ". Kontrol yang disorot: " + label + ".";
      el("figcaption",instruction,figure);
      const nav = el("div","",slide); nav.className = "illustration-toolbar illustration-footer";
      control("Sebelumnya",nav,() => { index--; draw(); },false,"left").disabled = index === 0;
      const audio = el("div","",nav); audio.className = "workspace-guide-audio";
      narration = window.WorkspaceGuideAudio?.attach(audio,() => instruction);
      control(index === slides.length - 1 ? "Selesai" : "Berikutnya",nav,() => {
        if (index === slides.length - 1) finish(); else { index++; draw(); }
      },true,index === slides.length - 1 ? "check" : "right");
      if (focusHeading) headline.focus({preventScroll:true});
      narration?.play();
    }
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open","");
    draw();
  }

  window.WorkspacePractice = { has:(view,topic) => Boolean(getGuide(view,topic)),open };
})();
