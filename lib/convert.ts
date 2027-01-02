export type ConvertState = { units: bigint; rate?: bigint; balance?: bigint; pool?: bigint; gas?: bigint; buying: boolean };

export function quote(units: bigint, rate: bigint, buying: boolean) {
  const out = buying ? units * rate : units / rate;
  // Selling never takes the remainder that is too small to convert.
  return { out, spend: buying ? units : out * rate };
}
/** Largest input that both the wallet and the pool can cover. */
export function maxInput(balance: bigint, pool: bigint, rate: bigint, buying: boolean) {
  const limit = buying ? pool / rate : pool * rate;
  return balance < limit ? balance : limit;
}
export function problem({ units, rate, balance, pool, gas, buying }: ConvertState): string {
  if (!rate || balance === undefined || pool === undefined) return "Could not read the conversion contract yet.";
  if (gas === 0n) return "You need a little test AVAX to pay the network fee.";
  if (units === 0n) return "";
  if (units > balance) return "Not enough balance in this wallet.";
  const { out } = quote(units, rate, buying);
  if (out === 0n) return "Amount is too small.";
  if (out > pool) return "The conversion pool does not hold enough " + (buying ? "cTZS" : "USDC") + " for this amount.";
  return "";
}
