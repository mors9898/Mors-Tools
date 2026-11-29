const COOKIE = "mors_admin";
const SESSION_SECONDS = 4 * 60 * 60;
const attempts = new Map();

function json(data, status, headers) {
  const out = new Headers(headers || {});
  out.set("content-type", "application/json; charset=utf-8");
  out.set("cache-control", "no-store");
  out.set("x-content-type-options", "nosniff");
  return new Response(JSON.stringify(data), { status: status || 200, headers: out });
}
function cookies(request) {
  const raw = request.headers.get("Cookie") || "";
  const entry = raw.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return entry ? entry.slice(COOKIE.length + 1) : "";
}
function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(base64), x => x.charCodeAt(0));
}
async function signature(text, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text)));
}
function equal(a, b) {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a[i % (a.length || 1)] || 0) ^ (b[i % (b.length || 1)] || 0);
  return diff === 0;
}
async function newSession(env) {
  const payload = String(Date.now() + SESSION_SECONDS * 1000) + ":" + crypto.randomUUID();
  return base64url(new TextEncoder().encode(payload)) + "." + base64url(await signature(payload, env.SESSION_SECRET));
}
async function isAdmin(request, env) {
  if (!env.SESSION_SECRET) return false;
  const token = cookies(request);
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  let payload;
  try { payload = new TextDecoder().decode(fromBase64url(parts[0])); } catch { return false; }
  const values = payload.split(":");
  if (values.length !== 2 || Number(values[0]) < Date.now()) return false;
  try { return equal(fromBase64url(parts[1]), await signature(payload, env.SESSION_SECRET)); } catch { return false; }
}
function cookie(value, seconds) {
  return COOKIE + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + seconds;
}
function sameOrigin(request) {
  return request.headers.get("Origin") === new URL(request.url).origin;
}
function limited(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now(); const item = attempts.get(ip);
  if (!item || now - item.since > 15 * 60 * 1000) { attempts.set(ip, { since: now, count: 1 }); return false; }
  item.count += 1; return item.count > 8;
}
function gitHeaders(env) {
  return { authorization: "Bearer " + env.GITHUB_TOKEN, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "Mors-Tools-Admin" };
}
function fileUrl(env, withRef) {
  const base = "https://api.github.com/repos/" + encodeURIComponent(env.GITHUB_OWNER) + "/" + encodeURIComponent(env.GITHUB_REPO) + "/contents/site/data/catalog.json";
  return withRef ? base + "?ref=" + encodeURIComponent(env.GITHUB_BRANCH || "main") : base;
}
async function getCatalog(env) {
  const response = await fetch(fileUrl(env, true), { headers: gitHeaders(env) });
  if (!response.ok) throw new Error("GitHub read failed");
  const file = await response.json();
  const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(String(file.content || "").replace(/\\s/g, "")), x => x.charCodeAt(0))));
  return { data, sha: file.sha };
}
function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function https(value, label) {
  const raw = text(value, 500);
  if (!raw) return "";
  let url;
  try { url = new URL(raw); } catch { throw new Error(label + "هذا الطلب غير مسموح."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("استخدم رابط HTTPS صالحاً في حقل " + label + ".");
  return url.href;
}
function validate(input) {
  if (!input || !Array.isArray(input.items) || !Array.isArray(input.tutorials)) throw new Error("يجب إرسال قوائم العناصر والشروحات بشكل صحيح.");
  if (input.items.length > 300 || input.tutorials.length > 300) throw new Error("عدد العناصر أو الشروحات كبير جداً.");
  const ids = new Set();
  const items = input.items.map(item => {
    if (!item || typeof item !== "object") throw new Error("بيانات العنصر غير صحيحة.");
    const id = text(item.id, 64), title = text(item.title, 80);
    if (!id || !title || ids.has(id)) throw new Error("اسم العنصر أو معرّفه غير صالح أو مكرر.");
    ids.add(id);
    return { id, title, kind: text(item.kind, 30), category: text(item.category, 40), platform: text(item.platform, 40), description: text(item.description, 300), websiteUrl: https(item.websiteUrl, "الموقع"), downloadUrl: https(item.downloadUrl, "التحميل"), imageUrl: https(item.imageUrl, "التحميل") };
  });
  const guideIds = new Set();
  const tutorials = input.tutorials.map(guide => {
    if (!guide || typeof guide !== "object") throw new Error("بيانات الشرح غير صحيحة.");
    const id = text(guide.id, 64), title = text(guide.title, 80), itemId = text(guide.itemId, 64);
    if (!id || !title || guideIds.has(id)) throw new Error("عنوان الشرح أو معرّفه غير صالح أو مكرر.");
    if (itemId && !ids.has(itemId)) throw new Error("الموقع أو الأداة المرتبطة بالشرح غير موجودة.");
    guideIds.add(id);
    return { id, title, description: text(guide.description, 200), url: https(guide.url, "الموقع"), itemId };
  });
  return { items, tutorials };
}
async function saveCatalog(env, data) {
  const current = await getCatalog(env);
  const bytes = new TextEncoder().encode(JSON.stringify(data, null, 2) + "\n");
  let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte);
  const response = await fetch(fileUrl(env, false), {
    method: "PUT",
    headers: { ...gitHeaders(env), "content-type": "application/json" },
    body: JSON.stringify({ message: "Update Mors Tools catalog", content: btoa(binary), sha: current.sha, branch: env.GITHUB_BRANCH || "main" })
  });
  if (!response.ok) throw new Error("GitHub write failed");
}
async function fetchAsset(request, env, path) {
  const target = new URL(path, request.url);
  const asset = await env.ASSETS.fetch(new Request(target, request));
  const headers = new Headers(asset.headers);
  headers.set("content-security-policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  return new Response(asset.body, { status: asset.status, headers });
}
async function handle(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/login" && request.method === "POST") {
    if (!sameOrigin(request)) return json({ error: "هذا الطلب غير مسموح." }, 403);
    if (limited(request)) return json({ error: "محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة." }, 429);
    const body = await request.json().catch(() => ({}));
    const provided = typeof body.password === "string" ? body.password : "";
    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 16 || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) return json({ error: "إعداد تسجيل الدخول غير مكتمل." }, 503);
    if (!equal(new TextEncoder().encode(provided), new TextEncoder().encode(env.ADMIN_PASSWORD))) return json({ error: "كلمة المرور غير صحيحة." }, 401);
    return json({ ok: true }, 200, { "set-cookie": cookie(await newSession(env), SESSION_SECONDS) });
  }
  if (url.pathname === "/api/logout" && request.method === "POST") {
    if (!sameOrigin(request)) return json({ error: "هذا الطلب غير مسموح." }, 403);
    return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  }
  if (url.pathname.startsWith("/api/")) {
    if (!(await isAdmin(request, env))) return json({ error: "سجّل الدخول أولاً." }, 401);
    if (url.pathname === "/api/session" && request.method === "GET") return json({ ok: true });
    if (url.pathname === "/api/catalog" && request.method === "GET") {
      try { return json((await getCatalog(env)).data); } catch { return json({ error: "تعذر قراءة محتوى الموقع من GitHub." }, 502); }
    }
    if (url.pathname === "/api/catalog" && request.method === "PUT") {
      if (!sameOrigin(request)) return json({ error: "هذا الطلب غير مسموح." }, 403);
      const raw = await request.text();
      if (raw.length > 150000) return json({ error: "بيانات الموقع أكبر من الحد المسموح." }, 413);
      try { const data = validate(JSON.parse(raw)); await saveCatalog(env, data); return json({ ok: true }); }
      catch (error) { return json({ error: error instanceof Error && error.message.includes("الصورة") ? error.message : "تعذر حفظ التغييرات. تحقق من البيانات وصلاحيات GitHub." }, 400); }
    }
    return json({ error: "المسار غير موجود." }, 404);
  }
  if (url.pathname === "/" || url.pathname === "/admin" || url.pathname === "/admin/") return fetchAsset(request, env, "/index.html");
  return env.ASSETS.fetch(request);
}
export default { fetch: handle };


