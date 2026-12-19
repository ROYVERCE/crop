import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
const key = () => {
  const k = Buffer.from(process.env.PHONE_ENCRYPTION_KEY ?? "", "hex");
  if (k.length !== 32) throw new Error("PHONE_ENCRYPTION_KEY must be 32 bytes of hex (openssl rand -hex 32)");
  return k;
};
/** AES-256-GCM. Output: base64(iv | tag | ciphertext). Server-side only. */
export function encryptPhone(plain: string): string {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64");
}
export function decryptPhone(b64: string): string {
  const b = Buffer.from(b64, "base64"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}
