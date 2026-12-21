(() => {
  const root = document.getElementById("cycle"), status = document.getElementById("cycle-status");
  const params = new URLSearchParams(location.search), manage = params.get("manage") === "1";
  document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
  const id = params.get("id"), url = "/api/team-reviews";
  let state, response, step = 0, busy = false;
  function el(tag, text, parent = root) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }
  function button(label, action, parent = root, primary = false) {
    const node = el("button",label,parent);
    node.type = "button";
    node.classList.toggle("primary",primary);
    node.addEventListener("click",action);
    return node;
  }
  function field(label, value, parent = root, tag = "textarea") {
    const wrapper = el("label",label,parent);
    wrapper.className = "note";
    const input = el(tag,"",wrapper);
    input.value = value || ""; input.maxLength = 1200;
    return input;
  }
  function heading(title) {
    root.replaceChildren();
    const h = el("h2",title);
    h.tabIndex = -1; h.focus();
  }
  async function fetchData(path, options) {
    const res = await fetch(path,{cache:"no-store", ...options});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Evaluasi tidak tersedia.");
    return data;
  }
  async function write(action, payload = {}, redirect) {
    if (busy) return;
    busy = true;
    root.inert = true;
    status.textContent = "Menyimpan...";
    try {
      const data = await fetchData(url,{method:"POST",
        headers:{"Content-Type":"application/json","x-workspace-user":state.user},
        body:JSON.stringify({action,id,...payload})});
      if (redirect) redirect(data);
      else { status.textContent = "Tersimpan."; await load(); }
    } catch (error) { status.textContent = error.message; }
    finally { root.inert = false; busy = false; }
  }
  const path = (cycleId, management = false) => "./team-review-cycle.html?" +
    new URLSearchParams({id:cycleId,...(management ? {manage:"1"} : {})});
  function showList() {
    heading("Kelola evaluasi");
    el("p","Dalam test pribadi, Anda dapat menilai staf aktif selain Partner. Hanya Anda yang bisa mengisi test dan menerima notifikasinya. Evaluasi tim mengundang semua akun staf aktif.");
    const title = field("Nama evaluasi","",root,"input"); title.maxLength = 160;
    const short = el("input","",el("label","Gunakan versi ringkas "));
    short.type = "checkbox";
    const controls = el("div",""); controls.className = "actions";
    async function create(sample) {
      if (!title.value.trim()) { status.textContent = "Isi nama evaluasi."; title.focus(); return; }
      if (!sample && !confirm("Kirim undangan ini ke seluruh staf aktif? Untuk percobaan, pilih Buat test pribadi.")) return;
      try {
        const template = await fetchData("/api/management/team-review");
        if (template.user !== state.user) throw new Error("Akun telah berubah. Muat ulang halaman.");
        if (template.template.scoreDirection !== "higher-is-better") {
          status.textContent = "Simpan versi kuesioner dengan skala terbaru terlebih dahulu di Management.";
          return;
        }
        await write("create",{title:title.value,version:template.version,short:short.checked,sample,confirmLive:!sample},
          result => { location.href = path(result.id,true); });
      } catch (e) { status.textContent = e.message; }
    }
    button("Buat test pribadi",() => create(true),controls,true);
    button("Buka evaluasi untuk tim",() => create(false),controls);
    const list = el("ul","");
    for (const cycle of state.cycles) {
      const a = el("a",(cycle.sample ? "[TEST] " : "") + cycle.title,el("li","",list));
      a.href = path(cycle.id,true);
      a.after(" · " + ({open:"Dibuka",closed:"Ditutup",published:"Dirilis",cancelled:"Dibatalkan"}[cycle.state]));
    }
  }
  const number = value => value === null ? "—" : value.toLocaleString("id-ID",{maximumFractionDigits:1});
  function scores(result, parent = root) {
    const table = el("table","",parent); table.className = "comparison";
    const head = table.createTHead().insertRow();
    for (const label of ["Kriteria","Diri","Rekan"]) el("th",label,head).scope = "col";
    const body = table.createTBody();
    result.scores.forEach((score,i) => {
      if (!criterionApplies(state.template.criteria[i],result.role)) return;
      const row = body.insertRow();
      el("th",state.template.criteria[i].title,row).scope = "row";
      el("td",number(score.self),row);
      el("td",number(score.peer),row);
    });
  }
  function criterionApplies(criterion, role) {
    return !criterion.audience || criterion.audience === "all" || criterion.audience === role;
  }
  function recognition(parent = root) {
    el("h3","Apresiasi tim",parent);
    for (const [i,names] of state.recognition.entries()) {
      const card = el("article","",parent); card.className = "recognition-card";
      el("h4",state.template.categories[i].title,card);
      el("p",names.join(", ") || "Belum cukup nominasi untuk ditampilkan.",card);
    }
  }
  function managerDetail() {
    const {cycle,roster} = state;
    heading((cycle.sample ? "[TEST] " : "") + cycle.title);
    const back = el("a","Kembali ke daftar evaluasi"); back.href = "./team-review-cycle.html?manage=1";
    el("p",cycle.sample ? (roster.some(p => p.submitted) ? "Jawaban test Anda sudah diterima." : "Hanya Anda yang dapat mengirim jawaban test.") :
      roster.filter(p => p.submitted).length + " dari " + roster.length + " peserta sudah mengirim jawaban.");
    if (cycle.sample) {
      const sampleLink = el("a","Buka sebagai peserta test"); sampleLink.href = path(cycle.id);
      sampleLink.target = "_blank"; sampleLink.rel = "noopener";
    }
    if (cycle.state !== "published") {
      const controls = el("div",""); controls.className = "actions";
      const remove = button("Hapus evaluasi",() => {
        if (!confirm("Hapus evaluasi ini dari daftar? Pengisian akan ditutup. Jawaban dan riwayat tetap tersimpan dan hasil tidak akan dirilis.")) return;
        write("archive",{},() => { location.href = "./team-review-cycle.html?manage=1"; });
      },controls);
      remove.className = "review-remove";
    }
    if (cycle.state === "open") {
      const close = button("Tutup pengisian",() => {
        if (confirm("Tutup evaluasi? Jawaban baru tidak bisa dikirim setelah ditutup.")) write("close");
      });
      close.disabled = !roster.some(p => p.submitted);
      button("Batalkan evaluasi",() => {
        if (confirm("Batalkan evaluasi ini? Jawaban tidak akan dirilis.")) write("cancel");
      });
      return;
    }
    if (cycle.state === "cancelled") { el("p","Evaluasi dibatalkan. Hasil tidak akan dirilis."); return; }
    el("p","Ringkas masukan dengan kata-kata Anda sendiri. Jangan salin komentar yang mengungkap identitas penilai.");
    if (state.template.prompts.length === 6) {
      const expectations = el("details","");
      el("summary","Harapan tahun depan",expectations);
      el("p",state.template.prompts[5],expectations);
      if (!state.expectations?.length) el("p","Belum cukup masukan untuk ditampilkan.",expectations);
      else for (const entry of state.expectations) el("p",entry,expectations);
    }
    for (const person of roster) {
      const card = el("details",""); card.className = "review-evidence";
      el("summary",person.name + (person.reviewed ? " · Ditelaah" : " · Belum ditelaah"),card);
      scores(person.result,card);
      const comments = el("details","",card);
      el("summary","Masukan rekan untuk ditelaah",comments);
      person.result.notes.forEach((group,i) => {
        el("h4",state.template.prompts[i],comments);
        if (!group.length) el("p","Belum ada minimal tiga masukan.",comments);
        else for (const note of group) el("p",note,comments);
      });
      const keys = {strengths:"Kekuatan",development:"Area pengembangan",advice:"Saran Supervisor"};
      if (cycle.state === "closed") {
        const fields = Object.entries(keys).map(([key,label]) => [key,field(label,person.result.feedback?.[key],card)]);
        button("Simpan telaah",() => write("advice",{staffId:person.id,...Object.fromEntries(fields.map(([key,input]) => [key,input.value]))}),card,true);
      } else for (const [key,label] of Object.entries(keys)) {
        el("h4",label,card); el("p",person.result.feedback?.[key] || "—",card);
      }
    }
    recognition();
    if (cycle.state === "closed") {
      const publish = button("Rilis hasil",() => {
        if (confirm(cycle.sample ? "Rilis hasil test hanya kepada Anda?" : "Rilis ringkasan pribadi dan apresiasi tim kepada peserta?")) write("publish",{confirm:true});
      },root,true);
      publish.disabled = roster.some(p => p.requiresReview !== false && !p.reviewed);
      if (publish.disabled) el("p",cycle.sample ? "Simpan telaah ringkasan Anda sebelum merilis hasil test." : "Simpan telaah untuk setiap peserta sebelum merilis.");
    }
  }
  function staffResult() {
    heading("Ringkasan pribadi saya");
    el("p",state.result.name + (state.cycle.sample ? " · TEST pribadi" : ""));
    for (const [key,label] of [["strengths","Kekuatan"],["development","Area pengembangan"],["advice","Saran Supervisor"]]) {
      el("h3",label); el("p",state.result.feedback?.[key] || "Belum ada catatan.");
    }
    el("p","1 perlu banyak perbaikan · 6 sesuai harapan · 10 nilai tertinggi. Nilai rekan ditampilkan jika ada minimal tiga penilaian.");
    scores(state.result);
    recognition();
  }
  function questionnaire() {
    const {cycle,template,roster,self} = state;
    const total = template.categories.length + template.criteria.length;
    heading((cycle.sample ? "[TEST] " : "") + cycle.title);
    el("p","Berikan penilaian berdasarkan pekerjaan yang Anda amati langsung. Jangan tulis identitas atau data klien.");
    const form = el("form","");
    if (step < template.categories.length) {
      const category = template.categories[step], picks = response.nominations[step];
      el("h3",category.title,form);
      el("p",category.prompt + " Pilih hingga tiga rekan.",form);
      if (!roster.some(row => row.id !== self)) el("p",cycle.sample ? "Tidak ada rekan dalam daftar test ini. Test lama memakai daftar yang tersimpan saat dibuat." : "Tidak ada rekan lain yang dapat dinominasikan.",form);
      for (const person of roster.filter(row => row.id !== self)) {
        const label = el("label","",form); label.className = "nominee";
        const input = el("input","",label); input.type = "checkbox"; input.checked = picks.includes(person.id);
        el("span",person.name,label);
        input.onchange = () => {
          if (input.checked && picks.length === 3) {
            input.checked = false; status.textContent = "Pilih paling banyak tiga rekan."; return;
          }
          status.textContent = "";
          if (input.checked) picks.push(person.id);
          else picks.splice(picks.indexOf(person.id),1);
        };
      }
    } else if (step < total) {
      const i = step - template.categories.length, criterion = template.criteria[i];
      el("h3",criterion.title + " · " + (i + 1) + "/" + template.criteria.length,form);
      el("p",criterion.question,form);
      const guide = el("details","",form);
      el("summary","Panduan nilai 1–10",guide);
      criterion.anchors.forEach((anchor,n) => { if (anchor) el("p",(n + 1) + " · " + anchor,guide); });
      if (criterion.guide) el("p",criterion.guide,guide);
      if (!roster.some(person => criterionApplies(criterion,person.role))) el("p","Tidak ada staf dengan peran ini dalam evaluasi.",form);
      for (const [j,person] of roster.entries()) {
        if (!criterionApplies(criterion,person.role)) continue;
        const label = el("label",person.id === self ? "Diri sendiri" : person.name,form); label.className = "note";
        const select = el("select","",label); select.required = true;
        const opts = ["Pilih nilai","Belum bisa menilai",...template.scale.map((desc,n) => (n+1) + " · " + desc)];
        opts.forEach((label,n) => el("option",label,select).value = n === 0 ? "" : n === 1 ? "na" : String(n-1));
        const score = response.rows[j].scores[i];
        select.value = score === undefined ? "" : score === null ? "na" : String(score);
        select.onchange = () => { response.rows[j].scores[i] = !select.value ? undefined : select.value === "na" ? null : Number(select.value); };
      }
    } else {
      el("h3","Catatan dan masukan (opsional)",form);
      for (const [j,person] of roster.entries()) {
        const notes = el("details","",form);
        el("summary",person.id === self ? "Diri sendiri" : person.name,notes);
        for (let i=0;i<3;i++) field(template.prompts[i],response.rows[j].notes[i],notes).oninput = e => { response.rows[j].notes[i] = e.target.value; };
      }
      field(template.prompts[3],response.team[0],form).oninput = e => { response.team[0] = e.target.value; };
      field(template.prompts[4],response.team[1],form).oninput = e => { response.team[1] = e.target.value; };
      if (template.prompts.length === 6) {
        const expectation = field(template.prompts[5],response.team[2],form);
        expectation.required = true;
        expectation.placeholder = "Jika tidak ada, tulis: Tidak ada harapan tambahan.";
        expectation.oninput = () => {
          response.team[2] = expectation.value;
          expectation.setCustomValidity(expectation.value.trim() ? "" : "Isi harapan Anda untuk tahun depan.");
        };
      }
    }
    const actions = el("div","",form); actions.className = "actions";
    if (step) button("Kembali",() => { step--; questionnaire(); },actions);
    const next = el("button",step < total ? "Lanjut" : "Kirim jawaban",actions);
    next.type = "submit"; next.className = "primary";
    form.onsubmit = event => {
      event.preventDefault(); status.textContent = "";
      if (step < total) { step++; questionnaire(); }
      else if (confirm("Kirim jawaban? Anda tidak bisa mengubahnya setelah dikirim.")) write("submit",{response});
    };
  }
  async function load() {
    try {
      state = await fetchData(url + location.search);
      if (manage) id ? managerDetail() : showList();
      else if (state.result) staffResult();
      else if (state.cycle.state === "cancelled") heading("Evaluasi dibatalkan");
      else if (state.submitted || state.cycle.state !== "open") {
        heading(state.submitted ? "Jawaban sudah diterima" : "Pengisian sudah ditutup");
        el("p","Ringkasan hanya tersedia setelah Supervisor atau Partner merilis hasil.");
      } else {
        response ||= {rows:state.roster.map(row => ({staffId:row.id,
          scores:state.template.criteria.map(criterion => criterionApplies(criterion,row.role) ? undefined : null),notes:["","",""]})),
          nominations:state.template.categories.map(() => []),team:state.template.prompts.length === 6 ? ["","",""] : ["",""]};
        questionnaire();
      }
    } catch (error) { status.textContent = error.message; }
    finally { root.removeAttribute("aria-busy"); }
  }
  load();
})();
