/*
 * Cloudflare Worker speed-test endpoint.
 * Deploy this file as a Worker. It does not store uploaded data.
 * Routes:
 *   GET  /down?bytes=123456
 *   POST /up?bytes=123456
 */
const MAX_BYTES = 12_000_000;
const ALLOWED_ORIGIN = "*"; // Restrict to your portfolio origin after deployment if preferred.

function cors(origin) {
  const allowed = ALLOWED_ORIGIN === "*" || origin === ALLOWED_ORIGIN;
  return {
    ...(allowed ? { "Access-Control-Allow-Origin": ALLOWED_ORIGIN === "*" ? "*" : ALLOWED_ORIGIN } : {}),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Timing-Allow-Origin": allowed ? (ALLOWED_ORIGIN === "*" ? "*" : ALLOWED_ORIGIN) : "null"
  };
}
function response(body, status, headers) {
  return new Response(body, { status, headers });
}
function validBytes(value) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 && n <= MAX_BYTES ? n : null;
}
function randomStream(total) {
  let sent = 0;
  return new ReadableStream({
    pull(controller) {
      if (sent >= total) {
        controller.close();
        return;
      }
      const size = Math.min(64 * 1024, total - sent);
      const chunk = new Uint8Array(size);
      crypto.getRandomValues(chunk);
      sent += size;
      controller.enqueue(chunk);
    }
  });
}
export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "*";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return response(null, 204, headers);
    const url = new URL(request.url);

    if (url.pathname === "/down" && request.method === "GET") {
      const bytes = validBytes(url.searchParams.get("bytes") ?? "0");
      if (bytes === null) return response("Invalid bytes parameter", 400, headers);
      return response(randomStream(bytes), 200, {
        ...headers,
        "Content-Type": "application/octet-stream",
        "Content-Length": String(bytes),
        "X-Content-Type-Options": "nosniff"
      });
    }

    if (url.pathname === "/up" && request.method === "POST") {
      const bytes = validBytes(url.searchParams.get("bytes") ?? "");
      if (bytes === null) return response("Invalid bytes parameter", 400, headers);
      const declared = Number(request.headers.get("Content-Length"));
      if (Number.isFinite(declared) && declared !== bytes) {
        return response("Upload size mismatch", 400, headers);
      }
      let received = 0;
      if (request.body) {
        const reader = request.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          received += value.byteLength;
          if (received > bytes || received > MAX_BYTES) {
            await reader.cancel();
            return response("Upload exceeded declared size", 413, headers);
          }
        }
      }
      if (received !== bytes) return response("Incomplete upload", 400, headers);
      return response("OK", 200, { ...headers, "Content-Type": "text/plain" });
    }

    return response("Not found", 404, { ...headers, "Content-Type": "text/plain" });
  }
};
