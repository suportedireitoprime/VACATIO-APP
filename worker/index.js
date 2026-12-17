// Vacatio na Cloudflare Workers: site estatico + ponte da API.
// Replica as rewrites do vercel.json: /auth/v1, /rest/v1, /storage/v1 e
// /functions/v1 vao para https://api.vacatio.com.br (Supabase na VPS).
// Todo o resto e servido dos assets estaticos, com fallback SPA.
const API_PREFIXES = ["/auth/v1/", "/rest/v1/", "/storage/v1/", "/functions/v1/"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (API_PREFIXES.some((p) => url.pathname.startsWith(p))) {
      const target = new URL(url.pathname + url.search, "https://api.vacatio.com.br");
      const proxied = new Request(target, request);
      proxied.headers.set("host", "api.vacatio.com.br");
      proxied.headers.set("x-forwarded-host", url.host);
      proxied.headers.set("x-forwarded-proto", "https");
      return fetch(proxied);
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    const path = url.pathname;
    headers.set("x-frame-options", "SAMEORIGIN");
    if (path.startsWith("/assets/") || path.endsWith(".wasm")) {
      headers.set("cache-control", "public, max-age=31536000, immutable");
      headers.set("x-content-type-options", "nosniff");
      if (path.endsWith(".wasm")) headers.set("content-type", "application/wasm");
    } else if (path === "/sw-cache.js" || path === "/index.html" || path === "/") {
      headers.set("cache-control", "public, max-age=0, must-revalidate");
    } else if (path.startsWith("/images/")) {
      headers.set("cache-control", "public, max-age=604800, stale-while-revalidate=2592000");
    } else if (path.startsWith("/audio/")) {
      headers.set("cache-control", "public, max-age=2592000, stale-while-revalidate=604800");
    } else if (path.startsWith("/laws-bundle/")) {
      headers.set("cache-control", "public, max-age=86400, stale-while-revalidate=604800");
    }
    return new Response(response.body, { status: response.status, headers });
  },
};
