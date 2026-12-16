export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  if (url.searchParams.get("test") === "1" || request.headers.get("x-test") === "1") {
    return new Response(JSON.stringify({ ok: true, ignored: true }), { headers: { "content-type": "application/json" } });
  }
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const today = new Date().toISOString().slice(0, 10);
  const key = `visits:${today}`;
  let count = parseInt(await env.ANALYTICS.get(key) || "0", 10);
  count += 1;
  await env.ANALYTICS.put(key, String(count));
  // also total
  let total = parseInt(await env.ANALYTICS.get("visits:total") || "0", 10);
  total += 1;
  await env.ANALYTICS.put("visits:total", String(total));
  return new Response(JSON.stringify({ ok: true, today: count, total }), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" }
  });
}
export async function onRequestGet(context) {
  const { env } = context;
  const total = await env.ANALYTICS.get("visits:total") || "0";
  return new Response(JSON.stringify({ total: parseInt(total, 10) }), { headers: { "content-type": "application/json" } });
}
