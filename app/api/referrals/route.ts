import {limited} from "../../../lib/rate-limit";
import { NextResponse } from "next/server";
import { admin } from "../../../lib/supabase/admin";
import { canRefer, newReferralCode, REFERRAL_CODE } from "../../../lib/referral";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
async function userFor(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return null;
  return (await admin().auth.getUser(token)).data.user;
}

export async function GET(request: Request) {
  try {
    const user = await userFor(request); if (!user) return fail("Sign in first.", 401);
    const db = admin();
    let { data } = await db.from("referral_codes").select("code").eq("user_id", user.id).maybeSingle();
    if (!data) {
      await db.from("referral_codes").upsert({ user_id: user.id, code: newReferralCode() }, { onConflict: "user_id", ignoreDuplicates: true });
      ({ data } = await db.from("referral_codes").select("code").eq("user_id", user.id).maybeSingle());
    }
    if (!data) throw new Error("no code");
    const { count, error } = await db.from("referrals").select("*", { count: "exact", head: true }).eq("referrer_user_id", user.id);
    if (error) throw error;
    return NextResponse.json({ code: data.code, invited: count ?? 0 });
  } catch { return fail("Referrals are not available yet.", 503); }
}

export async function POST(request: Request) {const blocked=limited(request,"referrals",10);if(blocked)return blocked;
  try {
    const user = await userFor(request); if (!user) return fail("Sign in first.", 401);
    const code = String((await request.json())?.code ?? "");
    if (!REFERRAL_CODE.test(code)) return fail("Invalid invite code.", 400);
    const db = admin();
    const { data, error } = await db.from("referral_codes").select("user_id").eq("code", code).maybeSingle();
    if (error) throw error;
    if (!data || !canRefer(data.user_id, user.id, user.created_at)) return fail("This invite cannot be applied.", 400);
    const saved = await db.from("referrals").upsert({ referred_user_id: user.id, referrer_user_id: data.user_id }, { onConflict: "referred_user_id", ignoreDuplicates: true });
    if (saved.error) throw saved.error;
    return NextResponse.json({ ok: true });
  } catch { return fail("Referrals are not available yet.", 503); }
}
