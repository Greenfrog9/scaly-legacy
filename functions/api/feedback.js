export async function onRequestPost(context) {
  const { request, env } = context;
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
  if (body.website) {
    return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
  }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const entry = JSON.stringify({ id, message, contact, ts: new Date().toISOString() });
  await env.ANALYTICS.put(`feedback:${id}`, entry);
  // keep a list of recent ids
  let list = await env.ANALYTICS.get("feedback:list") || "[]";
  try { list = JSON.parse(list); } catch { list = []; }
  list.unshift(id);
  if (list.length > 100) list = list.slice(0, 100);
  await env.ANALYTICS.put("feedback:list", JSON.stringify(list));
  return new Response(JSON.stringify({ ok: true, received: true }), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" }
  });
}
export async function onRequestGet(context) {
  const { env } = context;
  const listRaw = await env.ANALYTICS.get("feedback:list") || "[]";
  let ids;
  try { ids = JSON.parse(listRaw); } catch { ids = []; }
  const items = [];
  for (const id of ids.slice(0, 20)) {
    const raw = await env.ANALYTICS.get(`feedback:${id}`);
    if (raw) items.push(JSON.parse(raw));
  }
  return new Response(JSON.stringify({ feedback: items }), { headers: { "content-type": "application/json" } });
}
