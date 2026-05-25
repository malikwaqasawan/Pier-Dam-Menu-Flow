import type { MoneyDto } from "@/types/dto";

/** Square amounts are in the smallest currency unit (e.g. cents). */
export function formatMoney(money: MoneyDto): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: money.currency,
  }).format(money.amount / 100);
}

export function formatMoneyOrFallback(
  money: MoneyDto | null,
  fallback = "Price varies",
): string {
  if (!money) return fallback;
  return formatMoney(money);
}
