// Best effort: counts live in one server instance's memory. Move to a shared store before real traffic.
const hits = new Map<string, { count: number; reset: number }>();

export function allow(key: string, limit: number, windowMs = 60_000, now = Date.now()): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
  return ++entry.count <= limit;
}

export function limited(request: Request, name: string, limit: number): Response | null {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (allow(name + ":" + ip, limit)) return null;
  return Response.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429, headers: { "Retry-After": "60" } });
}
