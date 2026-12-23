import type { Item } from "@/data/items";
import { CONSULT_FORM_PATH } from "@/data/contact";

// 商品データ（items.ts）から、ページ・構造化データ・llms.txt で共用する文言を組み立てる。

/** 「¥10,000〜＋印刷代」。参考価格を掲載していない商品は undefined */
export function priceText(item: Item): string | undefined {
  if (!item.price) return undefined;
  const note = item.priceNote ?? "";
  // 「＋印刷代」「（1種）…」はそのまま続け、「印刷代込み」などは読点で区切る
  return `¥${item.price}${note && !/^[＋（]/.test(note) ? "、" : ""}${note}`;
}

/** 参考価格の下限（円） */
export function minPriceYen(item: Item): number | undefined {
  const digits = item.price?.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : undefined;
}

/** 具体的な目安がある納期だけを返す（「ご相談時にご案内します」は除く） */
export function leadTimeText(item: Item): string | undefined {
  return item.leadTime?.startsWith("ご相談時") ? undefined : item.leadTime;
}

/** 商品ページ冒頭と meta description に使う、価格・納期まで含めた要約 */
export function itemOverview(item: Item): string {
  const price = priceText(item);
  const leadTime = leadTimeText(item);
  return [
    item.summary,
    price ? `参考価格は${price}。` : "価格は個別にお見積りします。",
    leadTime ? `納期の目安は${leadTime}。` : "",
  ].join("");
}

/** 括弧書きの補足を除いた短い商品名（ボタンなど） */
export function shortItemName(item: Item): string {
  return item.name.replace(/（.*?）/g, "");
}

/** 商品名が入った状態で開く相談フォーム（専用フォームがある商品はそちら） */
export function itemConsultHref(item: Item): string {
  return item.ctaHref ?? `${CONSULT_FORM_PATH}?item=${item.id}`;
}

export function itemConsultLabel(item: Item): string {
  return item.ctaLabel ?? `${shortItemName(item)}について相談する`;
}
