/* Edit the Indonesian copy below. Targets are scoped to the active view. */
(() => {
  "use strict";

  const guides = {
    "my-work-view": ["Tugas Saya", "Gunakan menu ini untuk mencatat tugas, membuat langkah kecil, dan memantau tenggat.", [
      ["#my-work-title","Buat tugas","Tulis nama tugas di kolom ini, lalu tekan Enter. Gunakan judul yang menjelaskan hasil yang perlu diselesaikan."],
      [".my-work-open-task","Buka rincian tugas","Pilih judul untuk membuka rincian. Di sana Anda bisa menambah langkah, mengatur pengingat atau tenggat, dan menautkan tugas ke kasus yang sesuai."],
      ["[data-my-work-step-done], [data-my-work-done]","Tandai pekerjaan selesai","Centang lingkaran hanya ketika langkah atau tugas tersebut sudah selesai. Untuk membuka rincian, pilih judulnya, bukan lingkarannya."],
      ["[data-my-work-tab='archived']","Cari tugas lama","Buka Arsip untuk melihat tugas yang telah diarsipkan. Gunakan pencarian dan saringan tahun jika tersedia."]
    ]],
    "cases-view": ["Kasus", "Gunakan menu ini untuk mencatat surat, menindaklanjuti kasus, dan melacak penyelesaiannya.", [
      [".case-mobile-tabs select, [data-cases-tab='himbauan']","Pilih jenis kasus","Gunakan Himbauan untuk SP2DK dan Pemeriksaan untuk proses audit. SKP & STP dan Pengurangan Sanksi menampilkan tindak lanjut terkait."],
      ["[data-new-case]","Tambah kasus","Pilih jenis kasus terlebih dahulu, lalu masukkan wajib pajak, nomor surat, dan tanggal yang benar. Untuk klien di luar kontrak, gunakan pilihan klien eksternal jika tersedia."],
      ["#case-search","Cari kasus","Cari berdasarkan nama wajib pajak, nomor surat, atau catatan. Gunakan saringan PIC dan status untuk mempersempit daftar."],
      [".case-sheet-row-toggle","Buka rincian kasus","Pada tabel, buka rincian dari nomor baris. Catat tindak lanjut di lini masa dan periksa pembayaran atau tahapan berikutnya. Pilih kasus yang tepat sebelum menautkan tugas."]
    ]],
    "matrix-view": ["Pekerjaan Rutin", "Pilih pekerjaan bulanan untuk kewajiban rutin atau pekerjaan tahunan untuk pengendalian SPT dan laporan.", [
      ["[data-operations-mode='monthly']","Pekerjaan bulanan","Pilih masa pajak yang sesuai dan periksa kewajiban klien sebelum memperbarui status. Jangan gunakan periode lain hanya karena namanya mirip."],
      ["[data-operations-mode='annual']","Pekerjaan tahunan","Pilih tim dan tahun pajak yang benar. Gunakan lembar kerja tahunan untuk melacak penerimaan data dan penyelesaian pekerjaan."]
    ]],
    "matrix-view:annual": ["Pekerjaan Tahunan", "Pisahkan pekerjaan Akuntansi dan Pajak. Pastikan tahun pajak sesuai sebelum mengedit lembar kerja.", [
      ["[data-annual-team='accounting']","Lembar Akuntansi","Catat tiga kemajuan secara terpisah: admin teknis, data, dan penyusunan. Periksa kolom bukti penyampaian sebelum menganggap pekerjaan selesai."],
      ["[data-annual-team='tax']","Lembar Pajak","Pilih subjek SPT yang tepat, lalu pantau dokumen, persiapan, dan pelaporan atau pembayaran."],
      ["[data-operations-mode='monthly']","Kembali ke pekerjaan bulanan","Gunakan pekerjaan bulanan untuk kewajiban rutin. Perubahan di lembar tahunan bukan pengganti pembaruan bulanan."]
    ]],
    "client-management-view": ["Klien", "Buka data klien dari kategori yang tepat. Periksa nama, kode, dan NPWP agar tidak mengubah klien yang salah.", [
      ["#active-client-search, #proposal-search","Cari data klien","Ketik nama, PIC, atau identitas yang sesuai. Gunakan kategori di bagian atas untuk membedakan klien aktif, sesuai permintaan, tanpa biaya, atau arsip."],
      ["[data-new-client].client-fab","Tambah klien","Periksa dahulu apakah klien sudah terdaftar. Isi identitas dan informasi perikatan, lalu periksa kembali sebelum menyimpan."],
      ["[data-new-proposal].client-fab","Buat penawaran","Masukkan identitas calon klien dan biaya yang ditawarkan. Lanjutkan ke kontrak sebelum mengaktifkan klien."],
      ["[data-import-clients]","Impor klien","Periksa pratinjau, terutama pasangan nama yang mirip. Jangan lanjutkan bila Anda belum yakin data lama yang akan diperbarui sudah benar."]
    ]],
    "dashboard-view": ["Manajemen", "Gunakan menu ini untuk meninjau pekerjaan tim dan mengelola pengaturan yang sesuai dengan izin Anda.", [
      ["[data-management-tab='overview']","Tinjau KPI","Periksa periode laporan dan angka utama sebelum menarik kesimpulan. Telusuri pekerjaan yang masih membutuhkan tindak lanjut."],
      ["[data-management-tab='workload']","Kelola akses PIC","Periksa akun dan peran staf sebelum mengubah akses. Kode klaim berlaku sekali; berikan secara pribadi hanya kepada orang yang dituju."],
      ["[data-management-tab='features']","Atur fitur staf","Periksa kolom Associate dan Leader sebelum menyimpan pengaturan menu. Pilihan ini tidak mengubah siapa PIC suatu klien."],
      ["[data-management-tab='review']","Kelola evaluasi tim","Simpan versi kuesioner terlebih dahulu. Gunakan test pribadi sebelum membuka evaluasi tim, lalu telaah ringkasan per orang sebelum merilis hasil."]
    ]],
    "dashboard-view:review": ["Evaluasi Tim", "Kelola kuesioner dan siklus evaluasi secara terpisah. Perubahan pada kuesioner tidak mengubah siklus yang sudah dibuat.", [
      [".team-review-frame","Buka lembar kuesioner","Ubah pertanyaan dan panduan nilai, lalu simpan versi baru. Pilih Kelola evaluasi untuk membuat test pribadi atau membuka evaluasi tim."],
      [null,"Telaah sebelum merilis","Setelah pengisian ditutup, buka setiap nama di dalam siklus untuk mengisi saran. Jangan cantumkan nama pemberi masukan dalam ringkasan."]
    ]],
    "allocation-view": ["Alokasi PIC", "Bedakan PIC saat ini dari PIC usulan. Pastikan tahun alokasi benar sebelum menerapkan perubahan.", [
      ["#allocation-year","Periksa tahun alokasi","Pilih tahun yang akan dicatat. Mengganti PIC untuk tahun baru tidak boleh dianggap sebagai koreksi catatan tahun lalu."],
      ["#allocation-filter-next-pic","Saring PIC usulan","Centang untuk menyaring berdasarkan PIC usulan. Tanpa centang, saringan memakai PIC saat ini."],
      ["[data-apply-allocation]","Terapkan perubahan PIC","Periksa dulu jumlah klien dan usulan penanggung jawab. Menerapkan perubahan berbeda dari sekadar menyiapkan draf."]
    ]],
    "profile-view": ["Profil", "Gunakan profil untuk mengetahui ruang lingkup pekerjaan Anda dan menemukan kembali pemberitahuan.", [
      ["[data-profile-tab='clients']","Lihat daftar klien Anda","Buka daftar klien untuk memeriksa klien aktif yang ada dalam cakupan Anda."],
      ["[data-profile-tab='history']","Buka riwayat notifikasi","Notifikasi yang telah dibaca bisa dibuka kembali dari riwayat. Gunakan tombol tindakan pada pemberitahuan yang masih perlu ditindaklanjuti."],
      ["[data-open-appearance-settings]","Atur tampilan","Ubah bahasa, tema, dan pilihan tampilan dari pengaturan akun."]
    ]],
    "announcement-view": ["Pusat Notifikasi", "Baca pemberitahuan untuk mengetahui penugasan, pengingat, dan evaluasi yang perlu ditindaklanjuti.", [
      [".review-notice","Buka evaluasi atau hasil","Undangan membuka kuesioner. Pemberitahuan hasil membuka ringkasan pribadi di dalam dashboard."],
      [".announcement-item","Tandai pemberitahuan dibaca","Klik pemberitahuan untuk membacanya. Anda masih bisa menemukannya lagi di riwayat notifikasi."]
    ]],
    "client-view": ["Ringkasan Klien", "Pastikan Anda sedang membuka klien yang benar sebelum membaca riwayat atau menindaklanjuti pekerjaan.", [
      [".section-title","Periksa identitas","Gunakan identitas klien dan PIC yang tampil sebagai titik awal sebelum memeriksa pekerjaan bulanan, tahunan, atau kasus."]
    ]]
  };

  function element(tag, props = {}, label = "") {
    const item = document.createElement(tag);
    Object.entries(props).forEach(([key,value]) => item.setAttribute(key,value));
    item.textContent = label;
    return item;
  }
  const button = (label, cls = "ghost-btn") => element("button",{ type:"button",class:cls },label);
  const launch = button("Panduan", "workspace-guide-launch");
  launch.id = "workspace-guide-launch";
  launch.hidden = true;
  launch.setAttribute("aria-controls","workspace-guide-panel");
  launch.setAttribute("aria-expanded","false");
  const panel = element("section",{ id:"workspace-guide-panel",role:"dialog",lang:"id",popover:"manual",
    "aria-labelledby":"workspace-guide-title","aria-describedby":"workspace-guide-copy",class:"workspace-guide-panel" });
  panel.hidden = true;
  const shade = element("div",{class:"workspace-guide-shade",popover:"manual","aria-hidden":"true"});
  shade.hidden = true;
  const progress = element("p",{class:"workspace-guide-progress","aria-live":"polite"});
  const heading = element("h2",{id:"workspace-guide-title",tabindex:"-1"});
  const copy = element("p",{id:"workspace-guide-copy"});
  const controls = element("div",{class:"workspace-guide-actions"});
  const close = button("Tutup"), back = button("Kembali"), next = button("Lanjut","solid-btn");
  const practice = button("Panduan bergambar");
  close.setAttribute("popovertarget",panel.id);
  close.setAttribute("popovertargetaction","hide");
  window.WorkspaceGuideAudio?.icon(close,"close","Tutup");
  window.WorkspaceGuideAudio?.icon(back,"left","Kembali");
  controls.append(close,practice,back,next);
  const audio = element("div",{class:"workspace-guide-audio"});
  const narration = window.WorkspaceGuideAudio?.attach(audio,() => heading.textContent + ". " + copy.textContent);
  panel.append(progress,heading,copy,audio,controls);
  document.body.append(launch,shade,panel);

  let context = {}, opened = false, steps = [], index = 0, target = null, pending = 0;
  let guideKey = "", storageKey = "", visited = false;
  const find = selector => {
    if (!selector) return null;
    const root = selector === "[data-open-appearance-settings]" ? document : document.getElementById(context.view);
    return [...(root?.querySelectorAll(selector) || [])].find(node =>
      !node.closest("[hidden],.hidden,[inert]") && !node.disabled && node.getClientRects().length && getComputedStyle(node).visibility === "visible") || null;
  };
  const seen = () => {
    try { return localStorage.getItem(storageKey) === "1"; } catch { return false; }
  };
  function markSeen() {
    visited = true;
    launch.textContent = "Panduan";
    try { localStorage.setItem(storageKey,"1"); } catch {}
  }
  function place() {
    if (!opened) return;
    const candidate = find(steps[index]?.[0]);
    if (candidate !== target) {
      target?.classList.remove("workspace-guide-target");
      target = candidate;
      target?.classList.add("workspace-guide-target");
    }
    const viewport = window.visualViewport;
    const width = viewport?.width ?? innerWidth, height = viewport?.height ?? innerHeight;
    const x = viewport?.offsetLeft ?? 0, y = viewport?.offsetTop ?? 0;
    const gap = 10;
    const rect = target?.getBoundingClientRect();
    const inView = rect && rect.bottom > y && rect.top < y + height && rect.right > x && rect.left < x + width;
    const leftEdge = inView ? Math.max(x,rect.left - 5) : x;
    const topEdge = inView ? Math.max(y,rect.top - 5) : y;
    shade.style.left = leftEdge + "px";
    shade.style.top = topEdge + "px";
    shade.style.width = (inView ? Math.min(x + width,rect.right + 5) - leftEdge : 0) + "px";
    shade.style.height = (inView ? Math.min(y + height,rect.bottom + 5) - topEdge : 0) + "px";
    const tip = panel.getBoundingClientRect();
    const clamp = (value,min,max) => Math.max(min,Math.min(value,max));
    let left = x + width - tip.width - 14, top = y + height - tip.height - 76;
    if (inView) {
      left = rect.left;
      if (rect.bottom + gap + tip.height <= y + height) top = rect.bottom + gap;
      else if (rect.top - gap - tip.height >= y) top = rect.top - gap - tip.height;
      else if (rect.right + gap + tip.width <= x + width) { left = rect.right + gap; top = rect.top; }
      else if (rect.left - gap - tip.width >= x) { left = rect.left - gap - tip.width; top = rect.top; }
      else top = rect.top > y + height / 2 ? y + gap : y + height - tip.height - gap;
    }
    panel.style.left = clamp(left,x + gap,x + width - tip.width - gap) + "px";
    panel.style.top = clamp(top,y + gap,y + height - tip.height - gap) + "px";
  }
  function queuePlacement() {
    if (opened && !pending) pending = requestAnimationFrame(() => { pending = 0; place(); });
  }
  const changes = new MutationObserver(queuePlacement);
  function showStep() {
    narration?.reset();
    const [selector,title,message] = steps[index];
    progress.textContent = "LANGKAH " + (index + 1) + " DARI " + steps.length;
    heading.textContent = title;
    copy.textContent = message;
    back.disabled = index === 0;
    const done = index === steps.length - 1;
    if (window.WorkspaceGuideAudio) window.WorkspaceGuideAudio.icon(next,done ? "check" : "right",done ? "Selesai" : "Lanjut");
    else next.textContent = done ? "Selesai" : "Lanjut";
    find(selector)?.scrollIntoView({block:"nearest",inline:"nearest"});
    place();
    heading.focus({preventScroll:true});
    narration?.play();
  }
  function stop(restore = true) {
    if (!opened) return;
    narration?.reset();
    opened = false;
    changes.disconnect();
    if (pending) { cancelAnimationFrame(pending); pending = 0; }
    target?.classList.remove("workspace-guide-target");
    target = null;
    if (typeof panel.hidePopover === "function") panel.hidePopover();
    if (typeof shade.hidePopover === "function") shade.hidePopover();
    panel.hidden = true;
    shade.hidden = true;
    launch.setAttribute("aria-expanded","false");
    if (restore && !launch.hidden) launch.focus({preventScroll:true});
  }
  function start() {
    const guide = guides[guideKey];
    if (!guide || launch.hidden) return;
    steps = [[null,guide[0],guide[1]], ...guide[2].filter(([selector]) => !selector || find(selector))];
    index = 0;
    markSeen();
    shade.hidden = false;
    if (typeof shade.showPopover === "function") shade.showPopover();
    panel.hidden = false;
    if (typeof panel.showPopover === "function") panel.showPopover();
    opened = true;
    launch.setAttribute("aria-expanded","true");
    const view = document.getElementById(context.view);
    if (view) changes.observe(view,{childList:true,subtree:true});
    showStep();
  }
  launch.lang = "id";
  launch.onclick = () => {
    if (opened) stop();
    else if (window.WorkspacePractice?.has(context.view,context.topic)) {
      markSeen();
      window.WorkspacePractice.open(context.view,context.topic,launch,start,{availableMenus:context.availableMenus});
    }
    else start();
  };
  close.onclick = event => { event.preventDefault(); stop(); };
  practice.onclick = () => {
    if (!window.WorkspacePractice) return;
    stop(false);
    window.WorkspacePractice.open(context.view,context.topic,launch,start,{availableMenus:context.availableMenus});
  };
  back.onclick = () => { if (index > 0) { index--; showStep(); } };
  next.onclick = () => { if (index >= steps.length - 1) stop(); else { index++; showStep(); } };
  document.addEventListener("keydown", event => {
    if (!opened || event.key !== "Escape" || (!panel.contains(event.target) && event.target !== launch)) return;
    event.preventDefault();
    event.stopPropagation();
    stop();
  },true);
  document.addEventListener("focusin", event => {
    if (!opened || panel.contains(event.target) || event.target === launch) return;
    const box = panel.getBoundingClientRect(), focused = event.target.getBoundingClientRect();
    if (focused.left < box.right && focused.right > box.left && focused.top < box.bottom && focused.bottom > box.top) stop(false);
  });
  window.addEventListener("resize",queuePlacement);
  document.addEventListener("scroll",queuePlacement,{capture:true,passive:true});
  window.visualViewport?.addEventListener("resize",queuePlacement);
  window.visualViewport?.addEventListener("scroll",queuePlacement);

  window.WorkspaceGuide = {
    openGeneral(trigger) {
      if (!context.ready || !window.WorkspacePractice) return;
      stop(false);
      window.WorkspacePractice.open(context.available ? context.view : "",context.topic,trigger,undefined,{
        general:true,availableMenus:context.availableMenus
      });
    },
    update(nextContext) {
      context = nextContext;
      window.WorkspaceGuideAudio?.setUser(context.userId);
      const key = guides[context.view + ":" + context.topic] ? context.view + ":" + context.topic : context.view;
      const nextStorage = "tax-dashboard:guide-v1:" + context.userId;
      if (storageKey !== nextStorage) { storageKey = nextStorage; visited = seen(); stop(false); }
      if (key !== guideKey || !context.available) stop(false);
      guideKey = key;
      launch.hidden = context.enabled === false || !context.ready || !context.available || !guides[guideKey];
      launch.dataset.view = context.view;
      practice.hidden = !window.WorkspacePractice?.has(context.view,context.topic);
      if (launch.hidden) { stop(false); return; }
      launch.textContent = visited ? "Panduan" : "Mulai panduan";
      launch.setAttribute("aria-label","Panduan: " + guides[guideKey][0]);
    }
  };
})();
