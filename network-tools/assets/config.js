/*
 * Set this to the HTTPS URL of your deployed Cloudflare Worker.
 * Example: https://bibek-speedtest.your-subdomain.workers.dev
 */
window.SPEEDTEST_CONFIG = {
  endpoint: "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev",
  serverName: "Cloudflare Worker",
  pingSamples: 8,
  maxDownloadBytes: 12000000,
  maxUploadBytes: 6000000
};
