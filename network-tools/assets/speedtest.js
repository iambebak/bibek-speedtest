(() => {
  "use strict";
  const cfg = window.SPEEDTEST_CONFIG || {};
  const $ = id => document.getElementById(id);
  const endpoint = String(cfg.endpoint || "").replace(/\/+$/, "");
  const state = { running: false, controller: null, results: null };

  const ui = {
    server: $("serverName"), status: $("status"), phase: $("phase"),
    speed: $("mainSpeed"), unit: $("speedUnit"), caption: $("meterCaption"),
    download: $("download"), upload: $("upload"), ping: $("ping"),
    jitter: $("jitter"), progress: $("progressBar"), message: $("message"),
    start: $("startButton"), cancel: $("cancelButton"),
    actions: $("resultActions"), copy: $("copyButton"), share: $("shareButton")
  };

  ui.server.textContent = cfg.serverName || "Configured test server";

  function setProgress(value) { ui.progress.style.width = `${Math.max(0, Math.min(100, value))}%`; }
  function setStatus(value) { ui.status.textContent = value.toUpperCase(); }
  function setPhase(value) { ui.phase.textContent = value.toUpperCase(); }
  function displayMetric(el, value, unit) {
    el.innerHTML = `${Number.isFinite(value) ? value.toFixed(1) : "--"} <small>${unit}</small>`;
  }
  function abortError(error) { return error && error.name === "AbortError"; }
  function ensureConfigured() {
    if (!endpoint || endpoint.includes("YOUR-WORKER-NAME")) {
      throw new Error("Configure the Cloudflare Worker URL in assets/config.js before running the test.");
    }
  }
  function url(path, query = "") { return `${endpoint}/${path}${query}`; }

  async function pingTest(signal) {
    const samples = [];
    const count = Math.max(5, Math.min(15, Number(cfg.pingSamples) || 8));
    for (let i = 0; i < count; i++) {
      const start = performance.now();
      const response = await fetch(url("down", "?bytes=0&nonce=" + crypto.randomUUID()), {
        cache: "no-store", signal
      });
      if (!response.ok) throw new Error("Ping request failed.");
      await response.arrayBuffer();
      samples.push(performance.now() - start);
      setProgress(5 + ((i + 1) / count) * 15);
    }
    const sorted = [...samples].sort((a,b) => a-b);
    const trimmed = sorted.length >= 7 ? sorted.slice(1, -1) : sorted;
    const avg = trimmed.reduce((a,b) => a+b, 0) / trimmed.length;
    const diffs = [];
    for (let i = 1; i < samples.length; i++) diffs.push(Math.abs(samples[i] - samples[i-1]));
    const jitter = diffs.reduce((a,b) => a+b, 0) / Math.max(1, diffs.length);
    return { ping: avg, jitter };
  }

  async function downloadTest(signal) {
    const sizes = [1000000, 4000000, Math.min(Number(cfg.maxDownloadBytes) || 12000000, 12000000)];
    let totalBytes = 0, start = performance.now(), last = start, lastBytes = 0, current = 0;
    for (const bytes of sizes) {
      const t0 = performance.now();
      const response = await fetch(url("down", `?bytes=${bytes}&nonce=${crypto.randomUUID()}`), {
        cache: "no-store", signal
      });
      if (!response.ok) throw new Error("Download test failed. Check the Worker endpoint.");
      const reader = response.body.getReader();
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        const now = performance.now();
        if (now - last >= 180) {
          current = (totalBytes - lastBytes) * 8 / ((now - last) / 1000) / 1e6;
          ui.speed.textContent = current.toFixed(1);
          last = now; lastBytes = totalBytes;
        }
      }
      if (performance.now() - t0 > 12000) break;
      setProgress(20 + (sizes.indexOf(bytes) + 1) / sizes.length * 30);
    }
    const seconds = (performance.now() - start) / 1000;
    return totalBytes * 8 / seconds / 1e6;
  }

  async function uploadTest(signal) {
    const sizes = [500000, 2000000, Math.min(Number(cfg.maxUploadBytes) || 6000000, 6000000)];
    let totalBytes = 0, start = performance.now(), last = start, lastBytes = 0, current = 0;
    for (const bytes of sizes) {
      const payload = new Uint8Array(bytes);
      crypto.getRandomValues(payload.subarray(0, Math.min(bytes, 65536)));
      // Fill remaining bytes with a repeatable non-compressible pattern.
      for (let i = 65536; i < bytes; i += 65536) {
        payload.set(payload.subarray(0, Math.min(65536, bytes - i)), i);
      }
      const t0 = performance.now();
      const response = await fetch(url("up", `?bytes=${bytes}&nonce=${crypto.randomUUID()}`), {
        method: "POST", body: payload, cache: "no-store", signal,
        headers: { "Content-Type": "application/octet-stream" }
      });
      if (!response.ok) throw new Error("Upload test failed. Check Worker upload settings.");
      await response.arrayBuffer();
      totalBytes += bytes;
      const now = performance.now();
      current = bytes * 8 / ((now - t0) / 1000) / 1e6;
      ui.speed.textContent = current.toFixed(1);
      setProgress(55 + (sizes.indexOf(bytes) + 1) / sizes.length * 40);
      last = now; lastBytes = totalBytes;
      if (now - start > 20000) break;
    }
    return totalBytes * 8 / ((performance.now() - start) / 1000) / 1e6;
  }

  function reset() {
    state.running = false;
    ui.start.disabled = false;
    ui.start.hidden = false;
    ui.start.innerHTML = 'TEST AGAIN <span>→</span>';
    ui.cancel.hidden = true;
  }

  async function run() {
    if (state.running) return;
    state.running = true;
    state.results = null;
    state.controller = new AbortController();
    ui.start.disabled = true;
    ui.cancel.hidden = false;
    ui.actions.hidden = true;
    [ui.download, ui.upload, ui.ping, ui.jitter].forEach(el => displayMetric(el, NaN, el === ui.ping || el === ui.jitter ? "ms" : "Mbps"));
    ui.speed.textContent = "0.0";
    setProgress(0);
    try {
      ensureConfigured();
      setStatus("Testing");
      setPhase("PING");
      ui.caption.textContent = "Measuring latency";
      const latency = await pingTest(state.controller.signal);
      displayMetric(ui.ping, latency.ping, "ms");
      displayMetric(ui.jitter, latency.jitter, "ms");

      setPhase("DOWNLOAD");
      ui.caption.textContent = "Measuring download";
      const down = await downloadTest(state.controller.signal);
      displayMetric(ui.download, down, "Mbps");

      setPhase("UPLOAD");
      ui.caption.textContent = "Measuring upload";
      const up = await uploadTest(state.controller.signal);
      displayMetric(ui.upload, up, "Mbps");

      state.results = { download: down, upload: up, ping: latency.ping, jitter: latency.jitter, date: new Date().toISOString() };
      setProgress(100);
      setPhase("COMPLETE");
      ui.speed.textContent = down.toFixed(1);
      ui.caption.textContent = "Download speed";
      setStatus("Complete");
      ui.message.textContent = "Test completed. Results are approximate and depend on the selected test location.";
      ui.actions.hidden = false;
    } catch (error) {
      if (abortError(error)) {
        setStatus("Cancelled");
        ui.message.textContent = "The speed test was cancelled.";
      } else {
        setStatus("Error");
        ui.message.textContent = error.message || "Unable to complete the speed test.";
      }
      setPhase("NOT COMPLETE");
    } finally {
      reset();
      state.controller = null;
    }
  }

  ui.start.addEventListener("click", run);
  ui.cancel.addEventListener("click", () => state.controller?.abort());

  function resultText() {
    const r = state.results;
    if (!r) return "";
    return `Internet Speed Test\nDownload: ${r.download.toFixed(2)} Mbps\nUpload: ${r.upload.toFixed(2)} Mbps\nPing: ${r.ping.toFixed(2)} ms\nJitter: ${r.jitter.toFixed(2)} ms\nTested: ${new Date(r.date).toLocaleString()}`;
  }
  ui.copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(resultText()); ui.message.textContent = "Results copied to clipboard."; }
    catch { ui.message.textContent = "Clipboard access was blocked by your browser."; }
  });
  ui.share.addEventListener("click", async () => {
    const text = resultText();
    if (navigator.share) {
      try { await navigator.share({ title: "My Internet Speed Test", text }); }
      catch (e) { if (e.name !== "AbortError") ui.message.textContent = "Sharing was not available."; }
    } else {
      try { await navigator.clipboard.writeText(text); ui.message.textContent = "Sharing is unavailable. Results copied instead."; }
      catch { ui.message.textContent = "Sharing is not supported by this browser."; }
    }
  });
})();
