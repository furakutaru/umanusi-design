import { PACKAGES, getPackage, type OptionId, type Package } from "@/data/en/catalog";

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

/** 注文全体で 1 回だけ付けられるオプション（パッケージごとではなく、注文ごとの扱い）。 */
export const ORDER_LEVEL_OPTIONS: OptionId[] = ["express"];

/** 注文の 1 行 = 選んだパッケージ 1 つ + そのオプション。 */
export interface OrderLine {
  pkg: Package;
  picked: Map<OptionId, number>;
}

export type ParsedOrder =
  | { ok: true; lines: OrderLine[] }
  | {
      ok: false;
      error: "no_items" | "unknown_package" | "duplicate_package" | "invalid_option" | "invalid_quantity" | "conflicting_options";
    };

// リクエストの items（[{ packageId, options }]）を検証する。パッケージは 1 つ以上、重複なし。
// オプションはパッケージ単位で parseOptions を通し、注文全体で 1 回だけのオプションは合計 1 回までにする。
export function parseOrderItems(raw: unknown): ParsedOrder {
  const list = Array.isArray(raw) ? raw : [];
  if (list.length === 0) return { ok: false, error: "no_items" };
  if (list.length > PACKAGES.length) return { ok: false, error: "duplicate_package" };

  const lines: OrderLine[] = [];
  for (const item of list) {
    const packageId = (item as { packageId?: unknown })?.packageId;
    const pkg = typeof packageId === "string" ? getPackage(packageId) : undefined;
    if (!pkg) return { ok: false, error: "unknown_package" };
    if (lines.some((line) => line.pkg.id === pkg.id)) return { ok: false, error: "duplicate_package" };
    const parsed = parseOptions(pkg, (item as { options?: unknown }).options);
    if (!parsed.ok) return parsed;
    lines.push({ pkg, picked: parsed.picked });
  }

  for (const id of ORDER_LEVEL_OPTIONS) {
    if (lines.filter((line) => line.picked.has(id)).length > 1) return { ok: false, error: "conflicting_options" };
  }
  return { ok: true, lines };
}

/**
 * 選んだオプションの記録用の文字列（metadata・Airtable「オプション詳細」）。
 * パッケージが 1 つなら "extra-standx2,diorama"、複数なら "trading-card:cards-200;tapestry:express"。
 */
export function formatOptionDetail(lines: OrderLine[]): string {
  const entries = (picked: Map<OptionId, number>) => [...picked].map(([id, q]) => (q > 1 ? `${id}x${q}` : id)).join(",");
  if (lines.length === 1) return entries(lines[0].picked);
  return lines.map((line) => `${line.pkg.id}:${entries(line.picked)}`).join(";");
}
