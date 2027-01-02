import { getSupabaseBrowserClient } from "../auth-client";

let leaving = false;
export const isLeaving = () => leaving;

/** Shown straight away, so the tap never looks ignored. It stays until the landing page loads. */
function overlay() {
  const el = document.createElement("div");
  el.className = "leaving"; el.setAttribute("role", "status");
  el.innerHTML = '<img src="/crop-mark.svg" alt="" width="64" height="64"><i></i><p>Signing out…</p>';
  document.body.appendChild(el);
  return el;
}

/** Signs out of the CROP account and returns to the public landing page. */
export async function logout(disconnect?: () => unknown) {
  if (leaving) return;
  leaving = true;
  const screen = overlay();
  // A slow wallet connection must not hold up signing out.
  try { await Promise.race([Promise.resolve(disconnect?.()), new Promise(done => setTimeout(done, 1500))]); } catch { /* no wallet connected */ }
  const { error } = await getSupabaseBrowserClient().auth.signOut();
  if (error) { leaving = false; screen.remove(); alert(error.message); return; }
  window.location.assign("/");
}
