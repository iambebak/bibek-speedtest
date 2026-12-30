BIBEK KUNWAR - INTERNET SPEED TEST
==================================

WHAT IS INCLUDED
- index.php: standalone speed-test page
- assets/style.css: responsive dark/cyan design
- assets/config.js: Worker endpoint configuration
- assets/speedtest.js: browser-side measurement logic
- worker/worker.js: Cloudflare Worker download/upload endpoint

IMPORTANT ARCHITECTURE
The speed-test page is hosted on your cPanel account, but the actual test
traffic goes to a Cloudflare Worker. This avoids using your cPanel hosting
bandwidth for the download/upload test. Worker usage and platform limits still
apply. Results measure the visitor-to-Worker route, not an ISP-certified speed.

DEPLOY THE CLOUDFLARE WORKER
1. Sign in to Cloudflare Dashboard.
2. Open Workers & Pages.
3. Create a Worker (for example: bibek-speedtest).
4. Open its code editor.
5. Replace the starter code with the complete contents of worker/worker.js.
6. Deploy the Worker.
7. Copy its HTTPS workers.dev URL.

CONFIGURE THE FRONTEND
1. Open assets/config.js.
2. Replace:
   https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev
   with your deployed Worker URL.
3. Save the file.

UPLOAD TO CPANEL
1. Open cPanel File Manager.
2. Open public_html/it-tools/speedtest/
3. Upload index.php and the assets folder.
4. Keep the folder structure unchanged.
5. Visit:
   https://YOUR-DOMAIN/it-tools/speedtest/

OPTIONAL CORS RESTRICTION
The Worker currently permits cross-origin requests from any website.
After confirming your portfolio domain, change:
  const ALLOWED_ORIGIN = "*";
to:
  const ALLOWED_ORIGIN = "https://bibek-kunwar.com.np";
If you also use www, you can implement an explicit allowlist in cors().

TESTING AND LIMITS
- The Worker rejects individual test requests above 12 MB.
- The browser test transfers up to approximately 18 MB download and
  8.5 MB upload, plus small ping requests.
- Visitors should start tests manually. Do not auto-run tests.
- A test can be cancelled.
- Use HTTPS on both the portfolio and Worker.
- Cloudflare Workers quotas, request limits and account terms apply.
- Avoid presenting results as guaranteed ISP line speed.
- This package does not store visitor IPs or test results.

TROUBLESHOOTING
- "Configure the Cloudflare Worker URL": config.js still has the placeholder.
- CORS/network error: verify the Worker URL and that it is deployed.
- Upload fails: check that the Worker code was pasted completely and the
  request is not being blocked by a browser extension or network policy.
- Low or inconsistent readings: repeat the test, use a wired connection,
  close downloads/streams, and compare at different times.

SOURCE / LICENSE NOTE
This is original integration code for this portfolio. It is not a copy of
Cloudflare's official speed.cloudflare.com website or UI.
