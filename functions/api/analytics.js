export async function onRequestPost(context) {
  const { request } = context;
  const url = new URL(request.url);
  // Ignore test traffic
  if (url.searchParams.get("test") === "1" || request.headers.get("x-test") === "1") {
    return new Response(JSON.stringify({ ok: true, ignored: true }), { headers: { "content-type": "application/json" } });
  }
  // Simple rate limit placeholder (in production bind KV)
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  // For now just acknowledge; counters can be added with KV binding
  return new Response(JSON.stringify({ ok: true, event: "pageview", ip: ip.slice(0, 8) + "..." }), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" }
  });
}
export async function onRequestGet() {
  return new Response(JSON.stringify({ message: "analytics endpoint" }), { headers: { "content-type": "application/json" } });
}
