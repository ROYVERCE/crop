import type { Session } from "@supabase/supabase-js";

/** Records who invited this account. Safe to call again: the server keeps only the first. */
export async function claimReferral(session: Session) {
  const done = "crop-ref-done:" + session.user.id;
  const code = localStorage.getItem("crop-ref") || session.user.user_metadata?.referred_by;
  if (!code || localStorage.getItem(done)) return;
  try {
    const r = await fetch("/api/referrals", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token }, body: JSON.stringify({ code }) });
    if (r.status < 500) { localStorage.setItem(done, "1"); localStorage.removeItem("crop-ref"); }
  } catch { /* try again on the next visit */ }
}
