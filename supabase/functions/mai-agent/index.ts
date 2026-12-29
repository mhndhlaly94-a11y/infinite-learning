const SITE_ORIGIN = "https://mhndhlaly94-a11y.github.io";
const N8N_WEBHOOK_URL = "https://infinitelj.app.n8n.cloud/webhook/ask-ai";
const N8N_HEADER_NAME = "x-mai-site-key";

function responseHeaders(origin: string): Headers {
  return new Headers({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "accept, content-type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  });
}

function jsonResponse(origin: string, status: number, body: Record<string, unknown>): Response {
  const headers = responseHeaders(origin);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  if (origin !== SITE_ORIGIN) {
    return new Response("Origin not allowed", { status: 403 });
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: responseHeaders(origin) });
  }

  if (request.method === "GET" && new URL(request.url).searchParams.get("health") === "1") {
    const configured = Boolean(Deno.env.get("N8N_SITE_KEY"));
    return jsonResponse(origin, configured ? 200 : 503, {
      status: configured ? "ready" : "not_configured",
    });
  }

  if (request.method !== "POST") {
    return jsonResponse(origin, 405, { error: "Method not allowed" });
  }

  const siteKey = Deno.env.get("N8N_SITE_KEY");
  if (!siteKey) {
    return jsonResponse(origin, 503, { error: "M.AI backend is not configured" });
  }

  const headers = new Headers({
    Accept: request.headers.get("accept") || "application/json, text/plain",
    [N8N_HEADER_NAME]: siteKey,
  });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const upstream = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers,
      body: await request.arrayBuffer(),
      signal: controller.signal,
    });

    const upstreamHeaders = new Headers(upstream.headers);
    upstreamHeaders.delete("content-encoding");
    upstreamHeaders.delete("content-length");
    upstreamHeaders.delete("transfer-encoding");
    for (const [name, value] of responseHeaders(origin)) upstreamHeaders.set(name, value);
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: upstreamHeaders,
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    return jsonResponse(origin, timedOut ? 504 : 502, {
      error: timedOut ? "M.AI request timed out" : "Could not reach n8n",
    });
  } finally {
    clearTimeout(timeout);
  }
});
