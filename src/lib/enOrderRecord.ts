import { AIRTABLE_EN_BASE_ID } from "@/lib/airtable";

// 「海外注文」テーブルの書き込み先（ベースは問い合わせと共通、トークンは注文専用）。
export function enOrderAirtable() {
  return { baseId: AIRTABLE_EN_BASE_ID, token: process.env.AIRTABLE_EN_ORDER_TOKEN };
}

/** 値があるときだけ項目を足す（空の選択肢などを送って Airtable に拒否されないように）。 */
export function put(fields: Record<string, unknown>, key: string, value: unknown) {
  if (value === undefined || value === null || value === "") return;
  if (Array.isArray(value) && value.length === 0) return;
  fields[key] = value;
}

/** "extra-standx2,diorama" / "trading-card:cards-200;tapestry:express" → オプション ID の一覧（数量・パッケージ接頭辞は含めない、重複なし）。 */
export function optionIdsFromDetail(detail: string): string[] {
  const ids = detail
    .split(/[;,]/)
    .map((s) => s.trim().replace(/^[^:]*:/, "").replace(/x\d+$/, ""))
    .filter(Boolean);
  return [...new Set(ids)];
}

/** 入金済み以降のステータス。ここから「入金済み」に巻き戻さない。 */
export const PAID_OR_LATER_STATUSES = [
  "入金済み",
  "写真待ち",
  "プルーフ中",
  "制作・印刷中",
  "発送済み",
  "完了",
  "返金",
];
