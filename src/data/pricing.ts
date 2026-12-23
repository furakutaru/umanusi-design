import { ITEMS, type Item } from "./items";

// 価格の唯一の出どころは items.ts。ここでは「どの商品をどのカードに載せるか」だけを決める。
// 金額をこのファイルに直接書かないこと（商品ページ・llms.txt と食い違う原因になる）。

export const QUOTE_LABEL = "個別見積り";

export interface PriceEntry {
  id: string;
  serviceName: string;
  // 未設定なら個別見積り
  price?: string;
}

export interface PriceCard {
  title: string;
  items: PriceEntry[];
}

function getItem(id: string): Item {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`pricing: unknown item id "${id}"`);
  return item;
}

function entry(id: string, serviceName?: string): PriceEntry {
  const item = getItem(id);
  return { id, serviceName: serviceName ?? item.name, price: item.price };
}

export const DESIGN_PRICE_CARDS: PriceCard[] = [
  {
    title: "記念品・メモリアルグッズ",
    items: [
      entry("shoe-shield", "蹄鉄盾"),
      entry("victory-photo", "勝利写真"),
      entry("trading-card", "トレーディングカード（一種）"),
      entry("memorial-booklet"),
    ],
  },
  {
    title: "応援グッズ・アパレル",
    items: [entry("banner"), entry("tshirt"), entry("towel"), entry("cap"), entry("acrylic-stand")],
  },
  {
    title: "ロゴ・デザイン",
    items: [entry("logo"), entry("namecard-custom", "オーダーメイド名刺")],
  },
];

export interface PrintPriceEntry {
  id: string;
  productName: string;
  example: string;
}

// 商品ページの「参考印刷代」から、※以降の補足を除いた部分を使う
export const PRINT_PRICE_EXAMPLES: PrintPriceEntry[] = [
  "namecard-custom",
  "banner",
  "cap",
  "trading-card",
  "acrylic-stand",
  "towel",
].map((id) => {
  const item = getItem(id);
  return { id, productName: item.name, example: (item.printPriceExample ?? QUOTE_LABEL).split("※")[0].trim() };
});

export const PRICING_NOTES = [
  "詳細な価格は、デザインの複雑さや数量によって変動する場合があります。お気軽にお問い合わせください。",
  "価格にプラスして印刷代、送料がかかります。",
  "表示価格は全て税込みです。",
  "以下以外もお気軽にご相談ください。",
];

export const PRICING_STRUCTURE_NOTE =
  "料金は「デザイン制作費」と「商品製造費・印刷費・送料」の2つで構成されます。まとめてご依頼いただくと、ロゴを他のアイテムにも転用できるなど効率的に制作でき、パッケージ割引をご提案することもあります。イラストを使用する場合はイラストレーターの選定・手配・ディレクション費用が別途発生します。また特殊な仕様で通常の入稿先が使えない場合など、印刷所の選定にかかるディレクション費をいただく場合があります。";
