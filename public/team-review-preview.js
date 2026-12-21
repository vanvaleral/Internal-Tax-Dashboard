(() => {
  const defaults = {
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
  };
  function toTen(template) {
    if (template.scoreDirection === "higher-is-better") return template;
    if (template.scale.length === 10) return { ...template, scoreDirection:"higher-is-better",
      scale:[...template.scale].reverse(),
      criteria:template.criteria.map(row => ({ ...row, anchors:[...row.anchors].reverse() }))
    };
    const [best, strong, meets, below, weak] = template.scale;
    return { ...template, scoreDirection:"higher-is-better",
      scale:[best, "Hampir selalu melampaui standar kerja", strong, "Sedikit melampaui standar kerja", meets,
        "Hampir memenuhi standar kerja", below, "Sering belum memenuhi standar kerja",
        "Jauh di bawah standar pada sebagian besar pekerjaan", weak].reverse(),
      criteria:template.criteria.map(row => {
        const positions = row.anchors.length === 3 ? [0,4,9] : [0,2,4,6,9];
        const anchors = Array(10).fill("");
        row.anchors.forEach((text, index) => { anchors[positions[index]] = text; });
        return { ...row, anchors:anchors.reverse() };
      })
    };
  }
  if (window.editTeamReview) window.editTeamReview(toTen(defaults), preview, toTen);
  else preview(toTen(defaults));

  function preview(template) {
  document.querySelector(".review h1").textContent = template.title;
  const escape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const { criteria:full, categories, prompts, scale } = JSON.parse(JSON.stringify(template, (_, value) =>
    typeof value === "string" ? escape(value) : value));
  const short = full.filter(t => t.short);
  let topics = full;
  const people = [
    { name:"Ari", team:"Accounting" }, { name:"Bela", team:"Tax" },
    { name:"Citra", team:"Leader · Accounting", role:"leader" }, { name:"Dian", team:"Supervisor · Tax", role:"supervisor" }
  ];
  const supervisorAdvice = people.map((_, i) => i === 0
    ? "Sepakati batas waktu untuk mengingatkan klien dan beri kabar ke tim sebelum tenggat terancam."
    : "");
  const sampleTotals = [[3,2,2,1],[1,3,3,0],[2,1,1,3],[1,0,3,2],[1,2,3,1]];
  const subjects = [...people, { name:"Diri sendiri", team:"Evaluasi diri" }];
  const team = { workload:"", suggestion:"", expectation:"" };
  const applies = (topic, person) => !topic.audience || topic.audience === "all" || topic.audience === person.role;

  const unobserved = "Belum bisa menilai";
  const host = document.getElementById("review-flow");
  const ratings = full.map(() => subjects.map(() => ""));
  const notes = subjects.map(() => ({ creative:"", strength:"", improvement:"" }));
  const nominations = categories.map(() => ({ picks:[], skipped:false, example:"" }));
  let category = 0;
  let step = 0;

  function screen(markup, moveFocus = true) {
    host.innerHTML = markup;
    if (moveFocus) host.querySelector("h2")?.focus();
  }

  function start(moveFocus = true) {
    screen(`<p class="eyebrow">PENGATURAN EVALUASI</p><h2 tabindex="-1">Evaluasi akhir tahun</h2>
      <p>Pilih cakupan penilaian untuk seluruh tim. Kedua pilihan mencakup nominasi rekan, penilaian diri, dan masukan untuk tim.</p>
      <fieldset><legend>Jenis evaluasi</legend>
        <label class="nominee"><input type="radio" name="scope" data-full checked><span><strong>Lengkap · ${full.length} kriteria</strong><br><small>Semua kriteria penilaian.</small></span></label>
        <label class="nominee"><input type="radio" name="scope" data-short><span><strong>Ringkas · ${short.length} kriteria</strong><br><small>${short.map(row => row.title).join(', ')}.</small></span></label>
      </fieldset>
      <div class="actions"><button type="button" class="primary" data-action="launch">Pratinjau undangan</button>
      <button type="button" data-action="preview-results">Pratinjau hasil tim</button>
      <button type="button" data-action="preview-personal">Pratinjau ringkasan pribadi</button></div>`, moveFocus);
  }

  function inbox({ tag, title, message, action, button }) {
    screen(`<p class="eyebrow">PRATINJAU / TAMPILAN STAF</p><h2 tabindex="-1">Pusat Notifikasi</h2>
      <article class="inbox-card">
        <div class="inbox-heading"><span class="inbox-dot" aria-hidden="true"></span><strong>Team Review</strong><span>${tag}</span></div>
        <h3>${title}</h3><p>${message}</p>
        <button type="button" class="primary" data-action="${action}">${button}</button>
      </article>
      <p class="hint">Tampilan contoh. Tidak ada notifikasi yang dikirim.</p>`);
  }

  function invitation() {
    inbox({
      tag:"Perlu diisi", title:"Evaluasi rekan kerja sudah dibuka",
      message:"Berikan apresiasi kepada rekan, nilai kerja sama sepanjang tahun, dan isi penilaian diri.",
      action:"instructions", button:"Isi kuesioner"
    });
  }

  function notification() {
    screen(`<p class="eyebrow">PETUNJUK PENGISIAN</p><h2 tabindex="-1">Sebelum mulai</h2>
      <p>Ingat kembali pengalaman Anda bekerja bersama tim sepanjang tahun ini. Pilih rekan yang layak diapresiasi, lalu nilai rekan dan diri sendiri berdasarkan ${topics.length} kriteria.</p>
      <p>Gunakan kejadian yang Anda saksikan langsung. Jika belum pernah bekerja bersama atau tidak ada kesempatan untuk mengamati, pilih “${unobserved}”. Pilihan ini tidak memengaruhi nilai.</p>
      <p class="hint">Jawaban hanya tersedia selama halaman ini terbuka. Jangan cantumkan nama atau data klien.</p>
      <button type="button" class="primary" data-action="open">Mulai evaluasi</button>`);
  }

  function nomination() {
    const { title, prompt } = categories[category];
    const state = nominations[category];
    screen(`<p class="eyebrow">BAGIAN 1 / NOMINASI ${category + 1} DARI ${categories.length}</p>
      <h2 tabindex="-1">${title}</h2><p>${prompt}</p>
      <p class="hint">Pilih paling banyak tiga rekan. Urutan tidak berpengaruh. Anda juga boleh melewati kategori ini.</p>
      <form data-nomination>
        <fieldset><legend>Rekan yang menonjol</legend>
          ${people.map((person, i) => `<label class="nominee"><input type="checkbox" data-nominee value="${i}" ${state.picks.includes(i) ? "checked" : ""} ${state.skipped ? "disabled" : ""}><span><strong>${person.name}</strong> <small>${person.team}</small></span></label>`).join("")}
          <label class="nominee"><input type="checkbox" data-skip-nomination ${state.skipped ? "checked" : ""}><span>${unobserved}</span></label>
        </fieldset>
        <p class="error" data-error role="alert"></p>
        <label class="note">Contoh kontribusi (opsional)<span class="hint">Tulis nama rekan yang dinominasikan, situasi, tindakan, dan dampaknya. Jangan sertakan identitas klien.</span><textarea data-nomination-example maxlength="300" ${state.skipped ? "disabled" : ""}></textarea></label>
        <div class="actions"><button type="button" data-action="back-nomination">Kembali</button><button type="submit" class="primary">${category === categories.length - 1 ? "Lanjut ke masukan pribadi" : "Kategori berikutnya"}</button></div>
      </form>`);
    host.querySelector("[data-nomination-example]").value = state.example;
  }

  function question() {
    const topic = topics[step];
    screen(`<p class="eyebrow">BAGIAN 2 / PENILAIAN ${step + 1} DARI ${topics.length}</p><h2 tabindex="-1">${topic.title}</h2>
      <progress max="${topics.length}" value="${step}" aria-label="Kriteria sebelumnya"></progress><p>${topic.question}</p>
      <p class="hint"><strong>1 = ${scale[0]} · 6 = ${scale[5]} · 10 = ${scale[9]}</strong><br>Gunakan standar kerja sesuai tanggung jawab masing-masing. Pilih “${unobserved}” jika Anda belum melihat langsung pekerjaannya.</p>
      <details ${topic.guide ? "open" : ""}><summary>Panduan penilaian · skala 1–10</summary>
        <dl class="review-anchors">${topic.anchors.map((anchor, i) => anchor ? `<dt>${i + 1} · ${scale[i]}</dt><dd>${anchor}</dd>` : "").join("")}</dl>
        <p>${topic.guide || "Gunakan nilai yang paling sesuai dengan pekerjaan yang Anda amati."}</p>
      </details>
      <form data-topic>
        ${subjects.map((person, i) => applies(topic,person) ? `<fieldset>
          <legend>${person.name} <span>${person.team}</span></legend>
          <div class="choices">${[...scale, unobserved].map((label, j) => {
            const value = j === scale.length ? "unobserved" : String(j + 1);
            return `<label class="choice"><input type="radio" name="person-${i}" value="${value}" aria-label="${j === scale.length ? label : `${j + 1}: ${label}`}" ${ratings[step][i] === value ? "checked" : ""}><span>${j === scale.length ? label : j + 1}</span></label>`;
          }).join("")}</div>
        </fieldset>` : "").join("")}
        <p class="error" data-error role="alert"></p>
        <div class="actions"><button type="button" data-action="back">Kembali</button><button type="submit" class="primary">Lanjut</button></div>
      </form>`);
  }

  function comments() {
    screen(`<p class="eyebrow">BAGIAN 3 / CATATAN OPSIONAL</p><h2 tabindex="-1">Kekuatan dan saran pengembangan</h2><p>Jika Anda memberi nilai 1 atau 10, ceritakan satu kejadian yang mendasari penilaian Anda. Cukup jelaskan tindakan dan dampaknya tanpa menyebut identitas klien.</p>
      ${subjects.map((person, i) => `<fieldset><legend>${person.name}</legend>
        <label class="note">${prompts[0]} <textarea data-note="creative" data-person="${i}" maxlength="400"></textarea></label>
        <label class="note">${prompts[1]} <textarea data-note="strength" data-person="${i}" maxlength="500"></textarea></label>
        <label class="note">${prompts[2]} <textarea data-note="improvement" data-person="${i}" maxlength="500"></textarea></label></fieldset>`).join("")}
      <fieldset><legend>Evaluasi tim</legend>
        <p>${prompts[3]}</p>
        ${["Ya","Sebagian","Tidak",unobserved].map(value => `<label class="nominee"><input type="radio" name="workload" value="${value}" ${team.workload === value ? "checked" : ""}>${value}</label>`).join("")}
        <label class="note">${prompts[4]}<textarea data-team maxlength="500"></textarea></label>
        ${prompts[5] ? `<label class="note">${prompts[5]}<textarea data-expectation maxlength="1200"></textarea></label><p data-expectation-error role="alert"></p>` : ""}
      </fieldset>
            <div class="actions"><button type="button" data-action="back">Kembali</button><button type="button" class="primary" data-action="check">Periksa jawaban</button></div>`);
    host.querySelector("[data-team]").value = team.suggestion;
    if (prompts[5]) host.querySelector("[data-expectation]").value = team.expectation;
    for (const field of host.querySelectorAll("textarea[data-note]")) field.value = notes[Number(field.dataset.person)][field.dataset.note];
  }

  function check() {
    screen(`<p class="eyebrow">PERIKSA JAWABAN</p><h2 tabindex="-1">Ringkasan jawaban</h2>
      <p>Nominasi diberikan pada ${nominations.filter(row => row.picks.length).length} dari ${categories.length} kategori. Jawaban “${unobserved}” tidak diberi nilai.</p>
      <ul class="summary-list">${subjects.map((person, i) => {
        const applicable = topics.map((topic, n) => applies(topic,person) ? ratings[n][i] : "").filter(Boolean);
        return `<li><strong>${person.name}</strong><span>${applicable.filter(score => score !== "unobserved").length}/${applicable.length} teramati</span></li>`;
      }).join("")}</ul>
      <div class="actions"><button type="button" data-action="back-notes">Kembali ke catatan</button><button type="button" class="primary" data-action="finish">Selesaikan evaluasi</button></div>`);
  }

  // Peer samples describe the reviewer, not the scores they gave their colleagues.
  const peerSamples = [[2,2,3],[3,3,3],[2,3,2],[2,2,2],[2,3,3],[3,2,3],
    [3,null,null],[2,2,3],[2,2,2],[3,3,2],[2,1,2],[2,3,2],[3,2,3],[2,null,null],
    [2,3,2],[3,3,2],[2,2,3],[2,3,3]];

  function personalNotification() {
    inbox({
      tag:"Pribadi", title:"Ringkasan evaluasi Anda sudah tersedia",
      message:"Lihat perbandingan penilaian diri dan rekan, serta rangkuman masukan yang telah ditinjau Supervisor.",
      action:"sample-personal", button:"Lihat ringkasan pribadi"
    });
  }

  function ownSummary(sample = false, personIndex = null) {
    const demoRatings = [8,6,8,6,6,8];
    const person = people[personIndex ?? 0];
    const hasSampleScores = personIndex === null || personIndex === 0;
    const rows = (hasSampleScores ? (sample ? short : topics) : []).map((topic, i) => {
      if (!applies(topic,sample ? person : subjects.at(-1))) return "";
      const self = sample ? String(demoRatings[i] ?? 6) : ratings[i].at(-1);
      const peers = (peerSamples[full.indexOf(topic)] || []).filter(Number.isFinite).map(score => [10,8,6,4,1][score - 1]);
      const mean = peers.length >= 3 ? peers.reduce((sum, score) => sum + score, 0) / peers.length : null;
      const gap = mean !== null && self && self !== "unobserved" ? Number(self) - mean : null;
      const format = value => value.toFixed(1).replace(".", ",");
      return `<tr><th scope="row">${topic.title}</th><td>${!self || self === "unobserved" ? "–" : self}</td>
        <td>${mean === null ? "–" : format(mean)}</td><td>${gap === null ? "–" : (gap > 0 ? "+" : "") + format(gap)}</td></tr>`;
    });
    screen(`<p class="eyebrow">HASIL PRIBADI</p><h2 tabindex="-1">Ringkasan pribadi saya</h2>
      <p class="hint">${sample ? `Contoh fiktif · ${person.name} · ${person.team}. Nilai dan masukan hanya untuk pratinjau.` : "Kolom Diri berisi penilaian Anda. Kolom Rekan menggunakan angka ilustratif."} Ringkasan pribadi tidak tampil di hasil tim.</p>
      <section class="personal-feedback" aria-labelledby="peer-feedback">
        <h3 id="peer-feedback">Rangkuman masukan rekan</h3>
        <p class="hint">Contoh rangkuman setelah ditinjau Supervisor, tanpa nama penilai atau komentar mentah.</p>
        ${hasSampleScores ? `<div class="recognition-grid">
          <article class="recognition-card"><h3>Kekuatan</h3><p>Catatan rekonsiliasi rapi dan sumber angka mudah ditelusuri. Tim pajak dapat melanjutkan pekerjaan tanpa meminta ulang dokumen.</p></article>
          <article class="recognition-card"><h3>Perlu dikembangkan</h3><p>Jika dokumen klien belum lengkap, beri tahu PIC terkait lebih awal dan jelaskan pekerjaan mana yang masih bisa dilanjutkan.</p></article>
        </div>` : "<p>Belum ada rangkuman masukan untuk contoh ini.</p>"}
        <p><strong>Saran Supervisor:</strong> <span data-supervisor-advice></span></p>
      </section>
      <h3>Perbandingan nilai</h3>
      <p class="hint">Tanda – berarti belum dinilai atau belum ada cukup masukan.</p>
      <p class="hint">1 perlu banyak perbaikan · 6 sesuai harapan · 10 nilai tertinggi. Selisih = diri dikurangi rekan. Angka positif berarti nilai diri lebih tinggi daripada rata-rata nilai rekan.</p>
      <table class="comparison"><thead><tr><th scope="col">Kriteria</th><th scope="col">Diri</th><th scope="col">Rekan</th><th scope="col">Selisih</th></tr></thead>
        <tbody>${rows.join("") || '<tr><td colspan="4">Belum ada contoh nilai.</td></tr>'}</tbody></table>
      <h3>${prompts[0]}</h3><p data-own-example></p>
      <button type="button" data-action="${personIndex !== null ? "close-review" : sample ? "preview-personal" : "recognition"}">${personIndex !== null ? "Kembali ke telaah hasil" : sample ? "Kembali ke notifikasi" : "Kembali ke apresiasi tim"}</button>`);
    host.querySelector("[data-supervisor-advice]").textContent = supervisorAdvice[personIndex ?? 0].trim() || "Belum ada saran.";
    host.querySelector("[data-own-example]").textContent = sample ? (hasSampleScores ? "Menguji daftar pengecualian pada sampel yang sama dan mengurangi waktu pemeriksaan tanpa melewatkan selisih." : "Belum ada catatan.") : notes.at(-1).creative.trim() || "Belum ada catatan.";
  }

  function supervisorReview() {
    const adviceField = i => `<label class="note">Saran Supervisor untuk ${people[i].name}
      <textarea data-advice-person="${i}" maxlength="1200" placeholder="Tuliskan langkah pengembangan yang bisa dilakukan."></textarea></label>
      <button type="button" data-action="preview-advice" data-person="${i}">Pratinjau ringkasan ${people[i].name}</button>`;
    screen(`<p class="eyebrow">MANAJEMEN / ILUSTRASI HASIL</p><h2 tabindex="-1">Telaah hasil sebelum publikasi</h2>
      <p>Bandingkan masukan rekan dengan standar kerja dan bukti pekerjaan. Jangan ubah nominasi, jumlah penilai, atau nilai rekan menjadi rumus bonus.</p>
      <p class="hint">Buka nama staf untuk menulis saran. Perubahan hanya berlaku selama pratinjau terbuka.</p>
      <details class="review-evidence" open><summary>Ari · Accounting</summary>
        <dl class="review-anchors">
          <dt>Ekspektasi peran</dt><dd>Rekonsiliasi dapat ditelusuri ke dokumen sumber dan diserahkan sesuai tenggat yang disepakati.</dd>
          <dt>Masukan rekan: 3 observasi yang dapat dinilai</dt><dd>Ketelitian dan serah terima disebut sebagai kekuatan. </dd>
          <dt>Bukti yang diperiksa Supervisor</dt><dd>Dua rekonsiliasi sampel memiliki referensi sumber dan catatan koreksi. Satu penyerahan tertunda saat data belum lengkap; risiko disampaikan sebelum tenggat.</dd>
          <dt>Kreativitas · contoh perbandingan</dt><dd>Diri sendiri: 8 · Rekan: 6 (3 observasi). Daftar pengecualian memangkas pengecekan dari 40 ke 25 menit pada sampel yang sama tanpa mengurangi selisih yang ditemukan. Uji lagi pada periode lain sebelum diterapkan ke seluruh tim.</dd>
          <dt>Contoh tindak lanjut</dt><dd>Pertahankan pemeriksaan silang. Sepakati batas waktu untuk eskalasi data yang belum diterima.</dd>
        </dl>
        ${adviceField(0)}
      </details>
      <details class="review-evidence"><summary>Bela · Tax</summary>
        <dl class="review-anchors">
          <dt>Ekspektasi peran</dt><dd>Perlakuan pajak yang meragukan dicatat dan dibawa ke reviewer sebelum pengiriman.</dd>
          <dt>Masukan rekan: bukti belum cukup</dt><dd>Hanya 1 observasi yang dapat dinilai. Masukan belum cukup untuk dirangkum. Ini bukan berarti kinerjanya buruk.</dd>
          <dt>Bukti yang perlu diperiksa Supervisor</dt><dd>Periksa catatan review, dasar penentuan perlakuan, dan waktu eskalasi pada sampel pekerjaan. Bahas konteks dengan staf sebelum menyimpulkan.</dd>
        </dl>
        ${adviceField(1)}
      </details>
      ${people.slice(2).map((person, i) => `<details class="review-evidence"><summary>${person.name} · ${person.team}</summary>
        <p class="hint">Belum ada rangkuman masukan untuk contoh ini.</p>${adviceField(i + 2)}</details>`).join("")}
      <form data-release-review>
        <fieldset><legend>Yang akan dipublikasikan</legend>
          <p class="hint">Hanya penerima apresiasi per kategori dan contoh kontribusi yang disetujui. Ringkasan pribadi, nama penilai, dan komentar mentah tidak masuk notifikasi tim.</p>
          <label class="nominee"><input type="checkbox" required data-release-confirm><span>Saya telah memeriksa cakupan masukan dan meninjau isi yang akan dipublikasikan.</span></label>
        </fieldset>
        <button type="submit" class="primary">Lanjut ke hasil</button>
      </form>`);
    for (const field of host.querySelectorAll("[data-advice-person]")) field.value = supervisorAdvice[Number(field.dataset.advicePerson)];
  }

  function resultsNotification() {
    inbox({
      tag:"Hasil tersedia", title:"Apresiasi akhir tahun sudah tersedia",
      message:"Lihat rekan yang mendapat apresiasi dan contoh kontribusi mereka.",
      action:"recognition", button:"Lihat hasil tim"
    });
  }

  function recognition() {
    const submitted = ratings[topics.length - 1].every(Boolean);
    const ranked = categories.map((entry, i) => {
      const scores = (sampleTotals[i] || people.map(() => 0)).map((votes, person) => ({ person, votes:votes + Number(nominations[i].picks.includes(person)) }))
        .filter(row => row.votes >= 2).sort((a, b) => b.votes - a.votes);
      // Do not break a tie at the cutoff by roster order.
      const cutoff = scores.length > 3 && scores[2].votes === scores[3].votes ? scores[3].votes : -1;
      const honorees = scores.filter(row => row.votes > cutoff).slice(0, 3).sort((a, b) => a.person - b.person);
      return `<article class="recognition-card"><h3>${entry.title}</h3>
        <p><strong>${honorees.map(row => people[row.person].name).join(" · ") || "Belum ada penerima apresiasi"}</strong></p>
        <p class="hint">Contoh kontribusi: ${entry.example}</p>
        ${cutoff > 0 ? '<p class="hint">Hasil seri di batas tiga besar tidak diputuskan otomatis.</p>' : ""}</article>`;
    });
    screen(`<p class="eyebrow">04 / APRESIASI TIM</p><h2 tabindex="-1">Rekan yang menonjol</h2>
      <p>Hasil ini menggabungkan nominasi Anda dengan suara ilustratif. Nama ditampilkan menurut abjad, bukan peringkat.</p>
      <div class="recognition-grid">${ranked.join("")}</div>
      <p class="hint">Nilai pribadi, identitas penilai, dan komentar mentah tidak muncul di sini.</p>
      <div class="actions"><button type="button" data-action="preview-results">Kembali ke notifikasi</button>
      ${submitted ? '<button type="button" data-action="own-summary">Lihat ringkasan pribadi</button>' : ""}</div>`);
  }

  host.addEventListener("input", event => {
    const input = event.target;
    if (input.name === "workload") team.workload = input.value;
    if (input.matches("[data-team]")) team.suggestion = input.value;
    if (input.matches("[data-expectation]")) team.expectation = input.value;
    if (input.name.startsWith("person-")) ratings[step][Number(input.name.slice(7))] = input.value;
    if (input.matches("textarea[data-note]")) notes[Number(input.dataset.person)][input.dataset.note] = input.value;
    if (input.matches("textarea[data-advice-person]")) supervisorAdvice[Number(input.dataset.advicePerson)] = input.value;
    if (input.matches("[data-nomination-example]")) nominations[category].example = input.value;
  });
  host.addEventListener("change", event => {
    const input = event.target;
    const form = input.closest("[data-nomination]");
    if (!form) return;
    const state = nominations[category];
    const message = form.querySelector("[data-error]");
    message.textContent = "";
    if (input.matches("[data-nominee]")) {
      const selected = [...form.querySelectorAll("[data-nominee]:checked")];
      if (selected.length > 3) {
        input.checked = false;
        message.textContent = "Pilih paling banyak tiga rekan.";
        return;
      }
      state.picks = selected.map(choice => Number(choice.value));
    }
    if (input.matches("[data-skip-nomination]")) {
      state.skipped = input.checked;
      if (input.checked) state.picks = [];
      for (const choice of form.querySelectorAll("[data-nominee]")) {
        choice.checked = state.picks.includes(Number(choice.value));
        choice.disabled = state.skipped;
      }
      form.querySelector("[data-nomination-example]").disabled = state.skipped;
    }
  });
  host.addEventListener("submit", event => {
    if (event.target.matches("[data-release-review]")) {
      event.preventDefault();
      if (event.target.querySelector("[data-release-confirm]").checked) resultsNotification();
      return;
    }
    if (event.target.matches("[data-nomination]")) {
      event.preventDefault();
      if (category + 1 < categories.length) { category++; nomination(); }
      else question();
      return;
    }
    if (!event.target.matches("[data-topic]")) return;
    event.preventDefault();
    const firstMissing = ratings[step].findIndex((score,i) => !score && applies(topics[step],subjects[i]));
    if (firstMissing !== -1) {
      host.querySelector("[data-error]").textContent = `Pilih nilai atau “${unobserved}” untuk ${subjects[firstMissing].name}.`;
      host.querySelector(`input[name="person-${firstMissing}"]`).focus();
      return;
    }
    step++;
    if (step === topics.length) comments();
    else question();
  });
  host.addEventListener("click", event => {
    switch (event.target.closest("[data-action]")?.dataset.action) {
      case "launch":
        topics = host.querySelector("[data-full]").checked ? full : short;
        invitation(); break;
      case "instructions": notification(); break;
      case "preview-results": resultsNotification(); break;
      case "preview-personal": personalNotification(); break;
      case "sample-personal": ownSummary(true); break;
      case "open": nomination(); break;
      case "back-nomination": if (category > 0) { category--; nomination(); } else notification(); break;
      case "back": if (step > 0) { step--; question(); } else nomination(); break;
      case "check":
        if (prompts[5] && !team.expectation.trim()) {
          host.querySelector("[data-expectation-error]").textContent = "Isi harapan Anda. Jika tidak ada, tulis: Tidak ada harapan tambahan.";
          host.querySelector("[data-expectation]").focus();
        } else check();
        break;
      case "back-notes": comments(); break;
      case "finish": screen('<p class="eyebrow">JAWABAN LENGKAP</p><h2 tabindex="-1">Terima kasih</h2><p>Anda telah menyelesaikan seluruh bagian evaluasi.</p><button type="button" class="primary" data-action="close-review">Lihat tampilan manajemen</button>'); break;
      case "close-review": supervisorReview(); break;
      case "preview-advice": ownSummary(true, Number(event.target.closest("[data-person]").dataset.person)); break;
      case "recognition": recognition(); break;
      case "own-summary": ownSummary(); break;
    }
  });

  if (new URLSearchParams(location.search).get("preview") === "personal") ownSummary(true);
  else start(false);
  }
})();
