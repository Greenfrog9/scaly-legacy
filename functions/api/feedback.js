export async function onRequestPost(context) {
  const { request } = context;
  const url = new URL(request.url);
  if (url.searchParams.get("test") === "1") {
    return new Response(JSON.stringify({ ok: true, ignored: true }), { headers: { "content-type": "application/json" } });
  }
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const message = (body.message || "").trim().slice(0, 2000);
  const contact = (body.contact || "").trim().slice(0, 200);
  if (!message) {
    return new Response(JSON.stringify({ ok: false, error: "message required" }), { status: 400, headers: { "content-type": "application/json" } });
  }
  // Honeypot
  if (body.website) {
    return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
  }
  // In production: store in KV or append to private log
  // For now acknowledge
  return new Response(JSON.stringify({ ok: true, received: true }), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" }
  });
}
