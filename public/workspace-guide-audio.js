/* Read only curated guide text; never pass live workspace records here. */
(() => {
  "use strict";
  const engine = window.speechSynthesis;
  let active = null;
  let account = null, muted = false;
  const storageKey = () => "tax-dashboard:guide-muted:" + (account || "local");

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
      button.textContent = current ? "Hentikan narasi" : "Putar narasi";
      button.hidden = muted;
      mute.textContent = muted ? "Nyalakan suara" : "Bisukan suara";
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
  window.WorkspaceGuideAudio = { attach,setUser };
})();
