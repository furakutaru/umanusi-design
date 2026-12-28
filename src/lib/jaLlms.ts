import {
  CHEER_SET_ITEMS,
  CHEER_SET_LEAD,
  CHEER_SET_NAME,
  CHEER_SET_NOTES,
  CHEER_SET_PATH,
  CHEER_SET_PRICE,
} from "@/data/cheerSet";
import { SITE_URL } from "@/data/en/catalog";
import { ITEMS, type Item } from "@/data/items";
import { leadTimeText, priceText } from "@/lib/itemFacts";

const oneLine = (text: string) => text.replace(/\s*\n\s*/g, "／");

function itemLine(item: Item): string {
  const price = priceText(item);
  const leadTime = leadTimeText(item);
  const print = item.printPriceExample?.startsWith("ご相談時") ? undefined : item.printPriceExample;
  const facts = [
    price && `参考価格 ${price}`,
    leadTime && `納期目安 ${leadTime}`,
    print && `${item.printPriceLabel ?? "参考印刷代"} ${print}`,
    item.specNote && `仕様 ${item.specNote}`,
    item.addOn &&
      `オプション ${item.addOn.title}：${item.addOn.choices.map((c) => `${c.name} ${c.price}`).join("、")}。${item.addOn.notes.join("")}`,
  ].filter((fact): fact is string => Boolean(fact));
  return `- [${item.name}](${SITE_URL}/items/${item.id}): ${item.summary}${facts.map((f) => `【${oneLine(f).replace(" ", "】")}`).join("")}`;
}

function cheerSetText(): string {
  return [
    `## ${CHEER_SET_NAME}`,
    "",
    `${CHEER_SET_LEAD}詳細は[料金ページ](${SITE_URL}${CHEER_SET_PATH})に掲載している。`,
    "",
    `- 内容：${CHEER_SET_ITEMS.map((item) => `${item.name}（${item.spec}）`).join("、")}`,
    `- デザイン代 ${CHEER_SET_PRICE.designTotal}（単品合計 ${CHEER_SET_PRICE.designSubtotal} から ${CHEER_SET_PRICE.discount} 引き）＋印刷代の目安 ${CHEER_SET_PRICE.printTotal}（送料込み）で、総額の目安は ${CHEER_SET_PRICE.total}。タオルを5枚にした場合は ${CHEER_SET_PRICE.totalWithFiveTowels}`,
    ...CHEER_SET_NOTES.map((note) => `- ${note}`),
  ].join("\n");
}

// llms.ja.txt の {{...}} を items.ts の内容で埋める。価格・納期を本文に手書きしないこと。
export function renderJaLlms(template: string): string {
  const sections: Record<string, string> = {
    "{{CHEER_SET}}": cheerSetText(),
    "{{PRICED_ITEMS}}": ITEMS.filter((item) => item.price).map(itemLine).join("\n"),
    "{{UNPRICED_ITEMS}}": ITEMS.filter((item) => !item.price).map(itemLine).join("\n"),
  };
  return Object.entries(sections).reduce((text, [key, value]) => {
    if (!text.includes(key)) throw new Error(`llms.ja.txt: placeholder ${key} is missing`);
    return text.replace(key, () => value);
  }, template);
}
