import type { FAQEntry } from "./faq";
import { ITEMS, type Item } from "./items";
import { leadTimeText } from "@/lib/itemFacts";

// 用途別ページ「初勝利の記念」（/scenes/first-win）の内容。
// 商品の価格・納期は items.ts から取り、ここには書かない。
export const FIRST_WIN_PATH = "/scenes/first-win";

function getItem(id: string): Item {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`firstWin: unknown item id "${id}"`);
  return item;
}

export const FIRST_WIN_PURPOSES: { title: string; description: string; items: Item[] }[] = [
  {
    title: "手元に残す",
    description: "自分や家族のために。長く飾れて、あの日を思い出せるものを。",
    items: ["shoe-shield", "victory-photo", "acrylic-stand"].map(getItem),
  },
  {
    title: "関係者に配る",
    description: "騎手・調教師・厩務員さんや、馬主仲間へのお礼に。",
    items: ["trading-card", "tshirt", "cap"].map(getItem),
  },
  {
    title: "次のレースで使う",
    description: "2勝目に向けた応援や、口取り式で馬名を写真に残すために。",
    items: ["banner", "towel"].map(getItem),
  },
];

export const FIRST_WIN_ITEM_IDS = FIRST_WIN_PURPOSES.flatMap((purpose) => purpose.items.map((item) => item.id));

// ナムラライラック号の4点をもとにした費用の目安。
// 元の金額は、オーナー様の許可を得て note で公開済み（https://note.com/furakutaru/n/n20a84d50288f）。
// 蹄鉄盾の加工賃は制作当時にはなく、現在の料金（items.ts の shoe-shield）に合わせて加えている。
export const FIRST_WIN_CASE = {
  workId: "namura-lilac",
  costs: [
    { name: "馬名ロゴ", design: "¥30,000", production: "—" },
    { name: "横断幕", design: "¥10,000", production: "¥6,108（送料・紐込み）" },
    { name: "フェイスタオル", design: "¥10,000", production: "厚手3枚分の実費（1枚¥1,633＋送料¥350）" },
    { name: "蹄鉄盾", design: "¥20,000", production: "加工賃 ¥5,000〜＋木製の額 ¥1,899" },
  ],
  discount: "−¥5,000",
  designTotal: "¥65,000",
};

export const FIRST_WIN_OTHER_WORK_IDS = ["suivre-card", "age-runner-card", "firmarpoint-stand"];

const leadTime = (id: string) => leadTimeText(getItem(id)) ?? "ご相談時にご案内";

export const FIRST_WIN_FAQ: FAQEntry[] = [
  {
    question: "次の出走に間に合わせたいのですが、何から作るのがいいですか？",
    paragraphs: [
      `応援に使う横断幕やタオルを先に進めるのがおすすめです。納期の目安は、横断幕が${leadTime("banner")}、応援タオルが${leadTime("towel")}です。`,
      "多くの競馬場では、横断幕の掲示に事前の申請が必要です。デザインが決まった段階で画像を提出できるよう、早めにご相談ください。",
    ],
  },
  {
    question: "蹄鉄がまだ手元にありません。蹄鉄盾は相談できますか？",
    paragraphs: [
      "はい、ご相談いただけます。ナムラライラック号の場合も、次の蹄鉄交換を待つ間にロゴ・横断幕・タオルを先に作り、蹄鉄盾は最後に仕上げました。",
    ],
  },
  {
    question: "使える写真が少ないのですが、作れますか？",
    paragraphs: [
      "写真がなくても作れる場合が多いので、まずはご相談ください。スマートフォンの写真や、プリントをスキャンしたものから制作した例もあります。",
    ],
  },
  {
    question: "勝ってから時間が経っていても作れますか？",
    paragraphs: ["はい。勝利から時間が経ったあとや、引退後の制作も承っています。"],
  },
];
