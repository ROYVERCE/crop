const hits = new Map<string, number[]>();
/** Best-effort in-memory limiter (per server instance). Use Upstash/Redis in production. */
export function rateLimit(req: Request, bucket: string, max = 20, windowMs = 60_000): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const k = `${bucket}:${ip}`, now = Date.now();
  const arr = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  return arr.length <= max;
}
