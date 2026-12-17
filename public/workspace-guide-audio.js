/* Read only curated guide text; never pass live workspace records here. */
(() => {
  "use strict";
  const engine = window.speechSynthesis;
  let active = null;
  let account = null, muted = false;
  const storageKey = () => "tax-dashboard:guide-muted:" + (account || "local");
  const paths = {
    left:"M19 12H5m7-7-7 7 7 7", right:"M5 12h14m-7-7 7 7-7 7", close:"m6 6 12 12M18 6 6 18",
    check:"m5 12 4 4L19 6", focus:"M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5M10 12h4",
    stop:"M8 7h8v10H8z", play:"m9 6 10 6-10 6z",
    speaker:"M3 9v6h4l5 4V5L7 9zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12",
    muted:"M3 9v6h4l5 4V5L7 9zm13 1 5 5m0-5-5 5"
  };
  function icon(button,name,label) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d",paths[name]);
    svg.append(path);
    button.replaceChildren(svg);
    button.setAttribute("aria-label",label);
    button.title = label;
    button.classList.add("guide-icon-button");
  }

  function setUser(userId) {
    if (userId === account) return;
    active?.();
    account = userId;
    muted = false;
    try { muted = localStorage.getItem(storageKey()) === "1"; } catch {}
  }

  function attach(parent, readText) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost-btn";
    const mute = button.cloneNode(false);
    const status = document.createElement("span");
    status.className = "workspace-guide-audio-status";
    status.setAttribute("role","status");
    parent.append(button,mute,status);
    let current = null;

    function updateControls() {
      icon(button,current ? "stop" : "play",current ? "Hentikan narasi" : "Putar narasi");
      button.hidden = muted;
      icon(mute,muted ? "muted" : "speaker",muted ? "Nyalakan suara" : "Bisukan suara");
    }

    function reset() {
      if (current) {
        current = null;
        active = null;
        engine.cancel();
      }
      updateControls();
      status.textContent = "";
    }

    function play() {
      updateControls();
      if (muted || current) return;
      if (!engine || typeof window.SpeechSynthesisUtterance !== "function") {
        status.textContent = "Browser ini tidak mendukung narasi. Panduan tetap bisa dibaca.";
        return;
      }
      const voices = engine.getVoices();
      const supported = voices.filter(voice => /^id(?:[-_]|$)/i.test(voice.lang));
      const voice = supported.find(voice => voice.localService) || supported[0];
      if (!voice) {
        status.textContent = voices.length ? "Suara Bahasa Indonesia belum tersedia di perangkat ini." : "Daftar suara belum tersedia. Coba pilih Putar narasi.";
        return;
      }
      active?.();
      status.textContent = "";
      const utterance = new window.SpeechSynthesisUtterance(readText());
      utterance.lang = "id-ID";
      utterance.voice = voice;
      utterance.rate = 0.9;
      current = utterance;
      active = reset;
      const finish = error => {
        if (current !== utterance) return;
        current = null;
        active = null;
        updateControls();
        if (error) status.textContent = "Narasi tidak dapat diputar. Panduan tetap bisa dibaca.";
      };
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      updateControls();
      try { engine.speak(utterance); } catch { finish(true); }
    }
    button.onclick = () => current ? reset() : play();
    mute.onclick = () => {
      muted = !muted;
      try { localStorage.setItem(storageKey(),muted ? "1" : "0"); } catch {}
      if (muted) reset();
      else play();
    };
    updateControls();
    return { reset, play };
  }

  window.addEventListener("pagehide",() => active?.());
  window.WorkspaceGuideAudio = { attach,setUser,icon };
})();
