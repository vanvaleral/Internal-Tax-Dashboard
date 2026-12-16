window.editTeamReview = async function(defaults, preview, toTen) {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  document.documentElement.classList.toggle("embedded", window.parent !== window);
  const accent = params.get("accent");
  document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
  if (/^#[0-9a-f]{6}$/i.test(accent)) {
    const root = document.documentElement.style;
    root.setProperty("--accent", accent);
    const [r,g,b] = [1,3,5].map(i => {
      const channel = parseInt(accent.slice(i,i+2),16) / 255;
      return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    });
    if (.2126*r + .7152*g + .0722*b > .179) root.setProperty("--contrast", "#142b2f");
  }
  let score = 0;
  const local = location.protocol === "file:";
  const endpoint = "/api/management/team-review";
  const tabs = { criteria:"Kriteria", categories:"Nominasi", prompts:"Masukan", scale:"Skala nilai" };
  const labels = ["Cara kerja", "Kekuatan", "Pengembangan", "Beban kerja (pilihan)", "Saran untuk tim"];
  let tab = "criteria", version = 0, draft, dirty = false, upgrade = false, user;
  const status = (message, warn = false) => {
    $("status").textContent = message;
    $("status").classList.toggle("warn", warn);
  };
  function changed() {
    dirty = true;
    $("save").disabled = local;
    status(local ? "Mode lokal · Perubahan hanya untuk pratinjau." : "Versi " + version + " · Perubahan belum disimpan.");
  }
  window.addEventListener("beforeunload", event => {
    if (dirty) { event.preventDefault(); event.returnValue = true; }
  });
  async function request(options) {
    const response = await fetch(endpoint, { cache:"no-store", ...options });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Tidak dapat memuat kuesioner.");
    return result;
  }
  try {
    const source = local ? { template:defaults, version:0 } : await request();
    upgrade = source.template.scoreDirection !== "higher-is-better";
    draft = toTen(source.template);
    user = source.user;
    version = source.version;
  } catch (e) { status(e.message, true); return; }
  $("controls").hidden = false;
  $("title").value = draft.title;
  $("title").oninput = () => { draft.title = $("title").value; changed(); };
  $("save").disabled = local || !upgrade;
  status(local ? "Mode lokal · Perubahan hanya untuk pratinjau." :
    "Versi " + version + (upgrade ? " · Simpan versi baru untuk menjadikan 10 nilai tertinggi." : ""));
  function button(name, fn, title = name) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.setAttribute("aria-label", title);
    b.title = title;
    b.onclick = fn;
    return b;
  }
  function draw() {
    const rows = draft[tab];
    const criteria = tab === "criteria";
    const fixed = tab === "scale" || tab === "prompts";
    $("tabs").replaceChildren(...Object.entries(tabs).map(([key, name]) => {
      const b = button(name, () => { tab = key; draw(); document.querySelector(".sheet").scrollTo(0,0); });
      const badge = document.createElement("span");
      badge.textContent = draft[key].length;
      b.append(badge);
      b.setAttribute("aria-label", name + " (" + draft[key].length + ")");
      b.setAttribute("aria-pressed", String(tab === key));
      return b;
    }));
    $("scores").hidden = !criteria;
    $("scores").replaceChildren("Nilai", ...[...draft.scale.map((_, i) => String(i + 1)), "Panduan"].map((label, index) => {
      const b = button(label, () => {
        score = index;
        draw();
        $("scores").children[index].focus({preventScroll:true});
      }, index === 10 ? "Panduan tambahan" : "Nilai " + label + ": " + draft.scale[index]);
      b.setAttribute("aria-pressed", String(score === index));
      return b;
    }));
    document.querySelector(".sheet").dataset.tab = tab;
    $("add").hidden = fixed;
    $("help").textContent = criteria ? "Centang Ringkas untuk menyertakan kriteria dalam kedua versi. Isi panduan untuk nilai 1, 6, dan 10; nilai lain opsional." :
      tab === "scale" ? "Urutan tetap: 1 perlu banyak perbaikan, 6 sesuai harapan, 10 nilai tertinggi." :
      fixed ? "Tiga pertanyaan pertama berlaku untuk setiap orang, dua terakhir untuk tim." : "Pilih maksimal tiga rekan per kategori.";
    const table = document.querySelector(".sheet table");
    table.replaceChildren();
    const head = table.createTHead().insertRow();
    const headings = criteria ? ["No.","Ringkas","Kriteria","Pertanyaan",score === 10 ? "Panduan (opsional)" : "Nilai " + (score+1) + " · " + draft.scale[score],"Urutan"] :
      fixed ? ["Bagian","Teks"] : ["No.","Kategori","Pertanyaan","Contoh kontribusi","Urutan"];
    headings.forEach(label => {
      const th = document.createElement("th");
      th.scope = "col"; th.textContent = label; head.append(th);
    });
    const body = table.createTBody();
    rows.forEach((row, i) => {
      const tr = body.insertRow();
      tr.insertCell().textContent = tab === "prompts" ? labels[i] : String(i + 1);
      function field(obj, key, checkbox = false) {
        const input = document.createElement(checkbox ? "input" : "textarea");
        input.setAttribute("aria-label", headings[tr.cells.length] + " · " + (i + 1));
        if (checkbox) { input.type = "checkbox"; input.checked = obj[key]; }
        else { input.maxLength = 1200; input.value = obj[key]; }
        input.oninput = () => { obj[key] = checkbox ? input.checked : input.value; changed(); };
        tr.insertCell().append(input);
      }
      if (fixed) { field(rows, i); return; }
      if (criteria) field(row, "short", true);
      field(row, "title");
      if (criteria) {
        field(row, "question");
        if (score === 10) field(row, "guide");
        else field(row.anchors, score);
      } else { field(row, "prompt"); field(row, "example"); }
      const cell = tr.insertCell();
      for (const delta of [-1,1]) {
        const b = button(delta < 0 ? "↑" : "↓", () => {
          rows.splice(i + delta, 0, rows.splice(i, 1)[0]); changed(); draw();
        }, (delta < 0 ? "Naikkan" : "Turunkan") + " baris " + (i + 1));
        b.disabled = !rows[i + delta]; cell.append(b);
      }
      const remove = button("Hapus", () => {
        if (confirm("Hapus baris " + (i + 1) + " dari versi ini?")) { rows.splice(i, 1); changed(); draw(); }
      });
      remove.disabled = rows.length === 1; cell.append(remove);
    });
    $("add").disabled = rows.length >= (criteria ? 80 : 30);
  }
  $("add").onclick = () => {
    draft[tab].push(tab === "criteria" ? { title:"", question:"", anchors:Array(10).fill(""), short:false, guide:"" }
      : { title:"", prompt:"", example:"" });
    changed(); draw();
    document.querySelector(".sheet tbody tr:last-child textarea").focus();
  };
  function collect() {
    const copy = JSON.parse(JSON.stringify(draft));
    if (!copy.title.trim()) return status("Isi judul evaluasi.", true);
    if (!copy.criteria.some(row => row.short)) return status("Centang minimal satu kriteria Ringkas.", true);
    for (const row of copy.criteria) row.anchors = row.anchors.map(value => value.trim());
    for (const key of Object.keys(tabs)) {
      const missing = copy[key].findIndex(row => {
        const fields = typeof row === "string" ? [row] : row.anchors ? [row.title,row.question,row.anchors[0],row.anchors[5],row.anchors[9]] : [row.title,row.prompt,row.example];
        return fields.some(value => !value.trim());
      });
      if (missing >= 0) {
        tab = key;
        if (key === "criteria") {
          const row = copy.criteria[missing];
          const gap = [0,5,9].find(i => !row.anchors[i]);
          if (gap !== undefined && row.title.trim() && row.question.trim()) score = gap;
        }
        draw();
        const fields = document.querySelectorAll(".sheet tbody tr")[missing].querySelectorAll("textarea");
        [...fields].find(field => !field.value.trim())?.focus();
        return status(tabs[key] + ": lengkapi baris " + (missing + 1) + ".", true);
      }
    }
    return copy;
  }
  function showPreview(template, mode) {
    $("editor").hidden = true; $("viewer").hidden = false;
    const host = $("review-flow");
    host.replaceWith(host.cloneNode(false));
    preview(template, mode);
    $("return").focus();
  }
  $("preview").onclick = () => {
    const template = collect();
    if (template) showPreview(template);
  };
  $("review-results").onclick = () => showPreview(defaults, "supervisor");
  $("return").onclick = () => {
    $("viewer").hidden = true; $("editor").hidden = false;
    ($("review-flow").dataset.view === "supervisor" ? $("review-results") : $("preview")).focus();
  };
  $("save").onclick = async () => {
    const template = collect();
    if (!template || local || (!dirty && !upgrade)) return;
    $("controls").disabled = true; status("Menyimpan...");
    try {
      const saved = await request({ method:"POST", headers:{ "Content-Type":"application/json", "x-workspace-user":user },
        body:JSON.stringify({ version, template }) });
      version = saved.version; dirty = false; upgrade = false;
      $("save").disabled = true; status("Versi " + version + " tersimpan.");
    } catch (e) { status(e.message, true); }
    finally { $("controls").disabled = false; }
  };
  draw();
};
