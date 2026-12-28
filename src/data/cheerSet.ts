import { ITEMS, type Item } from "./items";
import { minPriceYen } from "@/lib/itemFacts";

// 「地方競馬 応援セット」（ロゴ＋応援タオル＋横断幕）の内容。料金ページ・トップ・事例ページ・llms.txt で共用する。
// デザイン代と横断幕の印刷代は items.ts から計算するので、ここに書かないこと。
export const CHEER_SET_ID = "cheer-set";
export const CHEER_SET_NAME = "地方競馬 応援セット";
export const CHEER_SET_PATH = `/price#${CHEER_SET_ID}`;
export const CHEER_SET_WORK_ID = "namura-lilac";

const DISCOUNT = 5000;
// 応援タオル（昇華転写フェイスタオル）の印刷代。2026-12-28 に印刷所の価格表で確認
const TOWEL_SHIPPING = 350;
const TOWEL_PRINT = { one: 2040, five: 7760 };

function getItem(id: string): Item {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`cheerSet: unknown item id "${id}"`);
  return item;
}

function designPrice(id: string): number {
  const price = minPriceYen(getItem(id));
  if (price === undefined) throw new Error(`cheerSet: "${id}" has no price`);
  return price;
}

// 横断幕の「参考印刷代」（90cm×110cm、送料込み）から金額を取り出す
function bannerPrintPrice(): number {
  const match = getItem("banner").printPriceExample?.match(/90cm×110cm ¥([\d,]+)/);
  if (!match) throw new Error("cheerSet: banner print price for 90cm×110cm not found");
  return Number(match[1].replace(/,/g, ""));
}

const yen = (amount: number) => `¥${amount.toLocaleString("en-US")}`;

const design = { logo: designPrice("logo"), towel: designPrice("towel"), banner: designPrice("banner") };
const designSubtotal = design.logo + design.towel + design.banner;
const designTotal = designSubtotal - DISCOUNT;
const bannerPrint = bannerPrintPrice();
const towelPrint = TOWEL_PRINT.one + TOWEL_SHIPPING;
const printTotal = bannerPrint + towelPrint;

export const CHEER_SET_ITEMS = [
  { id: "logo", name: "馬名ロゴ", spec: "データ納品", design: `${yen(design.logo)}〜`, print: "—" },
  {
    id: "towel",
    name: "応援タオル 1枚",
    spec: "昇華転写フェイスタオル 約34×85cm",
    design: `${yen(design.towel)}〜`,
    print: yen(towelPrint),
  },
  { id: "banner", name: "横断幕 1枚", spec: "90×110cm", design: `${yen(design.banner)}〜`, print: yen(bannerPrint) },
];

export const CHEER_SET_PRICE = {
  discount: yen(DISCOUNT),
  designSubtotal: `${yen(designSubtotal)}〜`,
  designTotal: `${yen(designTotal)}〜`,
  printTotal: yen(printTotal),
  total: `${yen(designTotal + printTotal)}〜`,
  totalWithFiveTowels: `${yen(designTotal + bannerPrint + TOWEL_PRINT.five + TOWEL_SHIPPING)}〜`,
};

export const CHEER_SET_LEAD =
  "愛馬のロゴを作り、そのまま応援タオルと横断幕まで一つのデザインで揃えるセットです。";

export const CHEER_SET_NOTES = [
  "金額は税込みの目安です。印刷代は送料を含む実費で、変わる場合があります。",
  "横断幕の掲示可否・サイズ規定は競馬場ごとに異なり、事前の申請が必要な場合もあります。事前にご確認ください。",
  "横断幕のサイズや生地の変更は、別途お見積りします。",
  "ロゴをすでにお持ちの場合はセットの対象外です。個別にお見積りします。",
];
