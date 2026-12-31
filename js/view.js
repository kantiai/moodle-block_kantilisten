/* The Listen button. SPDX-License-Identifier: GPL-2.0-or-later */
(function () {
  "use strict";

  const SAMPLE_RATE = 24000;
  const SEED = 0x5eed1234;
  const MAX_CHARS = 280;
  // Speech is made this many seconds ahead of what is being heard.
  const AHEAD_SECONDS = 20;
  const BLOCKS = "p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, td, th, dt, dd, div";
  const SKIP = ".kanti-listen-player, script, style, noscript, nav, footer, form, button, pre, code, [hidden], [aria-hidden='true']";

  function findText(root, selector) {
    try {
      return root.closest(selector) || document.querySelector(selector) || document.body;
    } catch (_) {
      return document.body;
    }
  }

  function extractText(root, selector) {
    const clone = findText(root, selector).cloneNode(true);
    clone.querySelectorAll(root.dataset.kantiSkip ? SKIP + ", " + root.dataset.kantiSkip : SKIP).forEach((n) => n.remove());
    // Keep a heading or list item from running into the next line.
    clone.querySelectorAll(BLOCKS).forEach((n) => n.append("\n"));
    clone.querySelectorAll("br").forEach((n) => n.replaceWith("\n"));
    return clone.textContent || "";
  }

  // Short pieces, so the first words are heard at once however long the page is.
  function splitText(text) {
    const pieces = [];
    for (const line of text.split(/\n+/)) {
      const clean = line.replace(/\s+/g, " ").trim();
      if (!clean) continue;
      let piece = "";
      for (const sentence of clean.split(/(?<=[.!?]["')\]\u201d\u2019]?) /)) {
        for (let rest = sentence; rest; ) {
          let part = rest;
          if (rest.length > MAX_CHARS) {
            const space = rest.lastIndexOf(" ", MAX_CHARS);
            part = rest.slice(0, space > 0 ? space : MAX_CHARS);
          }
          rest = rest.slice(part.length).trim();
          if (piece && piece.length + part.length >= MAX_CHARS) {
            pieces.push(piece);
            piece = "";
          }
          piece = piece ? piece + " " + part : part;
        }
      }
      if (piece) pieces.push(piece);
    }
    return pieces.filter((p) => /[\p{L}\p{N}]/u.test(p));
  }

  function initPlayer(root) {
    const playBtn = root.querySelector("[data-kanti-play]");
    const stopBtn = root.querySelector("[data-kanti-stop]");
    const statusEl = root.querySelector("[data-kanti-status]");
    const data = root.dataset;
    const label = playBtn.textContent;
    const say = (key) => { statusEl.textContent = data["kanti" + key] || ""; };

    let audio = null;
    let worker = null;
    let run = 0;
    let paused = false;

    function reset(statusKey) {
      run++;
      if (worker) { worker.terminate(); worker = null; }
      if (audio) { audio.close().catch(() => {}); audio = null; }
      paused = false;
      playBtn.textContent = label;
      stopBtn.hidden = true;
      say(statusKey);
    }

    function start() {
      const pieces = splitText(extractText(root, data.kantiSelector));
      if (!pieces.length) { say("Empty"); return; }
      const mine = ++run;
      audio = new (window.AudioContext || window.webkitAudioContext)();
      worker = new Worker(data.kantiWorker);
      let next = 0, playing = 0, endsAt = 0;

      const ask = () => {
        if (mine !== run) return;
        if (next >= pieces.length) return;
        if (endsAt - audio.currentTime > AHEAD_SECONDS) { setTimeout(ask, 1000); return; }
        worker.postMessage({ id: next, wasmUrl: data.kantiWasm, text: pieces[next++], seed: SEED });
      };
      const fail = (message) => {
        if (mine !== run) return;
        reset("Failed");
        console.error("Kanti Tiny:", message);
      };
      worker.onerror = (ev) => fail(ev.message);
      worker.onmessage = (ev) => {
        if (mine !== run) return;
        if (!ev.data.ok) { fail(ev.data.error); return; }
        const pcm = new Int16Array(ev.data.pcm);
        if (pcm.length) {
          const buf = audio.createBuffer(1, pcm.length, SAMPLE_RATE);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
          const source = audio.createBufferSource();
          source.buffer = buf;
          source.connect(audio.destination);
          const at = Math.max(endsAt, audio.currentTime + 0.05);
          endsAt = at + buf.duration;
          playing++;
          source.onended = () => {
            playing--;
            if (mine === run && !playing && next >= pieces.length) reset("Finished");
          };
          source.start(at);
          if (!paused) say("Playing");
        } else if (!playing && next >= pieces.length) {
          reset("Finished");
          return;
        }
        ask();
      };

      playBtn.textContent = data.kantiPause;
      stopBtn.hidden = false;
      say("Loading");
      ask();
    }

    playBtn.addEventListener("click", () => {
      if (!audio) { start(); return; }
      paused = !paused;
      playBtn.textContent = paused ? data.kantiResume : data.kantiPause;
      say(paused ? "Paused" : "Playing");
      // Rejects when Stop closes the sound first, which is fine.
      (paused ? audio.suspend() : audio.resume()).catch(() => {});
    });
    stopBtn.addEventListener("click", () => { reset("Ready"); playBtn.focus(); });
    window.addEventListener("pagehide", () => { if (audio) reset("Ready"); });
  }

  function initAll() {
    document.querySelectorAll(".kanti-listen-player").forEach((el) => {
      if (el.dataset.kantiBound) return;
      el.dataset.kantiBound = "1";
      initPlayer(el);
    });
  }

  window.kantiListen = initAll; // For pages that load parts later.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
