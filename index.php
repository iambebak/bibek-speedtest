<?php
// Standalone Internet Speed Test for Bibek Kunwar's portfolio.
// No database or PHP extensions required.
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#071923">
  <meta name="description" content="Test your internet download, upload, ping and jitter.">
  <title>Internet Speed Test | IT Tools</title>
  <link rel="stylesheet" href="assets/style.css">
  <script src="assets/config.js"></script>
  <script defer src="assets/speedtest.js"></script>
</head>
<body>
  <main class="page">
    <header class="topbar">
      <a class="brand" href="/">BIBEK KUNWAR <span>/ IT TOOLS</span></a>
      <span class="live"><i></i> BROWSER-BASED TEST</span>
    </header>

    <section class="intro">
      <p class="eyebrow">NETWORK DIAGNOSTICS</p>
      <h1>Internet <span>Speed Test</span></h1>
      <p class="sub">Measure the connection between this browser and the selected test location.</p>
    </section>

    <section class="test-panel" aria-live="polite">
      <div class="server-row">
        <div><span class="muted">TEST SERVER</span><strong id="serverName">Cloudflare Worker · Configure endpoint</strong></div>
        <div class="status" id="status">READY</div>
      </div>

      <div class="meter-wrap">
        <div class="meter">
          <div class="meter-inner">
            <div class="meter-label" id="phase">READY TO TEST</div>
            <div class="speed-value" id="mainSpeed">--</div>
            <div class="speed-unit" id="speedUnit">Mbps</div>
            <div class="meter-caption" id="meterCaption">Your internet speed</div>
          </div>
        </div>
      </div>

      <div class="metrics">
        <article class="metric">
          <div class="metric-title"><span class="metric-icon down">↓</span> DOWNLOAD</div>
          <div class="metric-value" id="download">-- <small>Mbps</small></div>
        </article>
        <article class="metric">
          <div class="metric-title"><span class="metric-icon up">↑</span> UPLOAD</div>
          <div class="metric-value" id="upload">-- <small>Mbps</small></div>
        </article>
        <article class="metric">
          <div class="metric-title"><span class="metric-icon ping">◷</span> PING</div>
          <div class="metric-value" id="ping">-- <small>ms</small></div>
        </article>
        <article class="metric">
          <div class="metric-title"><span class="metric-icon jitter">⌁</span> JITTER</div>
          <div class="metric-value" id="jitter">-- <small>ms</small></div>
        </article>
      </div>

      <div class="progress-track"><div id="progressBar"></div></div>
      <div class="action-row">
        <button id="startButton" type="button">START SPEED TEST <span>→</span></button>
        <button id="cancelButton" class="secondary" type="button" hidden>Cancel</button>
      </div>
      <p class="message" id="message">Press Start to measure your connection. Testing uses your internet data.</p>
      <div class="result-actions" id="resultActions" hidden>
        <button id="copyButton" class="secondary" type="button">Copy results</button>
        <button id="shareButton" class="secondary" type="button">Share results</button>
      </div>
    </section>

    <section class="notes">
      <div><strong>What is measured?</strong><p>Download and upload throughput, round-trip latency (ping), and latency variation (jitter).</p></div>
      <div><strong>Measurement note</strong><p>Results depend on your device, Wi-Fi, browser, network congestion and distance to the test server. They are not a guaranteed measurement of your ISP's advertised speed.</p></div>
    </section>
    <footer>Speed test powered by a Cloudflare Worker endpoint · <a href="https://developers.cloudflare.com/workers/" target="_blank" rel="noopener">Cloudflare Workers</a></footer>
  </main>
</body>
</html>
