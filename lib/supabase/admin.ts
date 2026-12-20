import { createClient } from "@supabase/supabase-js";

/** Service-role client. Import ONLY from Node.js API routes / server code. */
export const admin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the deployment environment.");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
};

export async function audit(actor: string, action: string, entity: string, entityId?: string, detail?: object) {
  try {
    const { error } = await admin().from("audit_logs").insert({
      actor, action, entity, entity_id: entityId, detail,
    });
    if (error) console.error("CROP audit write failed:", error.message);
  } catch (error) {
    // Audit failure must be observable without masking the payment state transition.
    console.error("CROP audit write failed:", error);
  }
}
