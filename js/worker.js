/* Makes the speech in the visitor's browser. SPDX-License-Identifier: GPL-2.0-or-later */
"use strict";

let enginePromise = null;

async function getEngine(wasmUrl) {
  if (!enginePromise) {
    enginePromise = (async () => {
      const bytes = await (await fetch(wasmUrl)).arrayBuffer();
      let chunks = null, mem = null;
      const { instance } = await WebAssembly.instantiate(bytes, {
        env: {
          on_pcm(ptr, n) {
            if (!chunks) return 0;
            const copy = new Int16Array(n);
            copy.set(new Int16Array(mem.buffer, ptr, n));
            chunks.push(copy);
            return 0;
          },
        },
      });
      const exp = instance.exports;
      mem = exp.memory;
      const textPtr = exp.kanti_text_buf();
      const textCap = exp.kanti_text_cap();
      exp.kanti_init();
      return {
        say(text, seed = 0x5EED1234) {
          const cleaned = String(text || "").trim();
          if (!cleaned) throw new Error("Text to speak must not be empty.");
          const enc = new TextEncoder();
          const all = [];
          let total = 0;
          const full = enc.encode(cleaned);
          const parts = [];
          if (full.length <= textCap) {
            parts.push(full);
          } else {
            let start = 0;
            while (start < cleaned.length) {
              let end = Math.min(cleaned.length, start + Math.floor(textCap / 2));
              while (end < cleaned.length && enc.encode(cleaned.slice(start, end)).length < textCap - 4096) {
                end = Math.min(cleaned.length, end + 1024);
              }
              if (end < cleaned.length) {
                const sp = cleaned.lastIndexOf(" ", end);
                if (sp > start) end = sp + 1;
              }
              const b = enc.encode(cleaned.slice(start, end));
              if (b.length) parts.push(b);
              start = end;
            }
          }
          for (const bytesChunk of parts) {
            new Uint8Array(mem.buffer, textPtr, bytesChunk.length).set(bytesChunk);
            chunks = [];
            const rc = exp.kanti_say(bytesChunk.length, seed >>> 0);
            if (rc < 0) throw new Error("Kanti synthesis failed (" + rc + ")");
            for (const c of chunks) { all.push(c); total += c.length; }
            chunks = null;
          }
          const out = new Int16Array(total);
          let off = 0;
          for (const c of all) { out.set(c, off); off += c.length; }
          return out;
        },
      };
    })();
  }
  return enginePromise;
}

self.onmessage = async (event) => {
  const { id, wasmUrl, text, seed } = event.data || {};
  try {
    const engine = await getEngine(wasmUrl);
    const pcm = engine.say(text, seed);
    self.postMessage({ id, ok: true, pcm: pcm.buffer }, [pcm.buffer]);
  } catch (err) {
    self.postMessage({ id, ok: false, error: err && err.message ? err.message : String(err) });
  }
};
