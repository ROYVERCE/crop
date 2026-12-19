import { createClient } from "@supabase/supabase-js";
/** Service-role client. Import ONLY from API routes / server code. */
export const admin = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
export async function audit(actor: string, action: string, entity: string, entityId?: string, detail?: object) {
  await admin().from("audit_logs").insert({ actor, action, entity, entity_id: entityId, detail });
}
