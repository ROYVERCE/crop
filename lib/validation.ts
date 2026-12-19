import { z } from "zod";

export const NETWORKS = {
  mpesa_tz: { label: "M-Pesa (Tanzania)", country: "TZ", currency: "TZS", prefix: "255" },
  airtel_tz: { label: "Airtel Money (Tanzania)", country: "TZ", currency: "TZS", prefix: "255" },
  mixx_tz: { label: "Mixx by Yas (Tanzania)", country: "TZ", currency: "TZS", prefix: "255" },
  halopesa_tz: { label: "HaloPesa (Tanzania · test mode)", country: "TZ", currency: "TZS", prefix: "255" },
  mpesa_ke: { label: "M-Pesa (Kenya)", country: "KE", currency: "KES", prefix: "254" },
} as const;

export type NetworkId = keyof typeof NETWORKS;

export const createLinkSchema = z.object({
  recipientName: z.string().trim().min(1).max(120),
  network: z.enum(["mpesa_tz", "airtel_tz", "mixx_tz", "halopesa_tz", "mpesa_ke"]),
  phone: z.string().trim()
    .transform((value) => value.replace(/[\\s()-]/g, ""))
    .refine((value) => /^\\+?\\d{12}$/.test(value), "Use international format, e.g. +255712345678"),
}).superRefine((v, ctx) => {
  const p = v.phone.replace("+", "");
  if (!p.startsWith(NETWORKS[v.network].prefix)) {
    ctx.addIssue({ code: "custom", path: ["phone"], message: `Number must start with +${NETWORKS[v.network].prefix}` });
  }
});

export const prepareSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]{10,32}$/),
  usdcAmount: z.number().finite().positive().max(10_000),
  chainId: z.union([z.literal(43113), z.literal(80002), z.literal(97)]),
  senderWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const confirmSchema = z.object({
  paymentId: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  txHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
});
