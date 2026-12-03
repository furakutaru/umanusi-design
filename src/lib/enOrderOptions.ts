import type { OptionId, Package } from "@/data/en/catalog";

export const MAX_EXTRA_STANDS = 20;

// 同時に選べない組み合わせ（どちらか一方のみ）
export const EXCLUSIVE_GROUPS: OptionId[][] = [
  ["cards-200", "cards-500"],
  ["large-stand-15", "large-stand-20", "large-stand-30"],
];

/** 数量を持てるのは Extra acrylic stands（1個あたり。+1 で 1 個増える）だけ。 */
export function maxQuantity(id: OptionId): number {
  return id === "extra-stand" ? MAX_EXTRA_STANDS : 1;
}

export type ParsedOptions =
  | { ok: true; picked: Map<OptionId, number> }
  | { ok: false; error: "invalid_option" | "invalid_quantity" | "conflicting_options" };

// リクエストの options を検証する。注文記録（en-order）と決済（checkout）で共用。
export function parseOptions(pkg: Package, raw: unknown): ParsedOptions {
  const list = Array.isArray(raw) ? raw : [];
  const picked = new Map<OptionId, number>();
  for (const item of list) {
    const id = (item as { id?: unknown })?.id;
    const qty = (item as { quantity?: unknown })?.quantity ?? 1;
    if (typeof id !== "string" || !pkg.optionIds.includes(id as OptionId) || picked.has(id as OptionId)) {
      return { ok: false, error: "invalid_option" };
    }
    const optionId = id as OptionId;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > maxQuantity(optionId)) {
      return { ok: false, error: "invalid_quantity" };
    }
    picked.set(optionId, qty);
  }
  if (EXCLUSIVE_GROUPS.some((group) => group.filter((id) => picked.has(id)).length > 1)) {
    return { ok: false, error: "conflicting_options" };
  }
  return { ok: true, picked };
}
