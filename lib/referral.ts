export const REFERRAL_CODE = /^[a-z2-9]{8}$/;
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export function newReferralCode(bytes: Uint8Array = crypto.getRandomValues(new Uint8Array(8))): string {
  return Array.from(bytes.slice(0, 8), b => ALPHABET[b % ALPHABET.length]).join("");
}
/** A referral counts only for a different person whose account is new. */
export function canRefer(referrerId: string, userId: string, userCreatedAt: string, now = Date.now()): boolean {
  return referrerId !== userId && now - Date.parse(userCreatedAt) <= 7 * 24 * 3600 * 1000;
}
