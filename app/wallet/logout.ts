import { getSupabaseBrowserClient } from "../auth-client";

let leaving = false;
export const isLeaving = () => leaving;

/** Signs out of the CROP account and returns to the public landing page. */
export async function logout(disconnect?: () => unknown) {
  leaving = true;
  try { await disconnect?.(); } catch { /* the wallet may not be connected */ }
  const { error } = await getSupabaseBrowserClient().auth.signOut();
  if (error) { leaving = false; alert(error.message); return; }
  window.location.assign("/");
}
