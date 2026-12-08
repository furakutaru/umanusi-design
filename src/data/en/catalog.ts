// 英語セクション（/en）の価格・条件の唯一の出どころ。
// ページの表、JSON-LD、llms.txt の英語セクションはすべてこのファイルを参照する。
// 価格を変えるときはここだけを直す。Tailwind のクラス文字列は置かない（src/data はスキャン対象外）。

export const SITE_URL = "https://www.umanusi-design.com";
export const EN_BASE_PATH = "/en";

export const CURRENCY = "USD";

export const REGIONS = [
  { code: "US", name: "United States" },
  { code: "AU", name: "Australia" },
] as const;

export const LEAD_TIME_WEEKS = { min: 3, max: 5 } as const;
export const REVISION_ROUNDS = 2;

// schema.org の在庫値。Rich Results Test でエラーになる場合は InStock に切り替える。
export const SCHEMA_AVAILABILITY = "https://schema.org/MadeToOrder";

// 寸法は米国向けにインチを併記する。
function toInches(mm: number, digits = 1): string {
  return (mm / 25.4).toFixed(digits).replace(/\.0$/, "");
}

// タペストリーの仕上がりサイズ（B2）。
export const TAPESTRY_SIZE = { name: "B2", widthMm: 515, heightMm: 728 } as const;
export const TAPESTRY_SIZE_LABEL = `${TAPESTRY_SIZE.name} (${TAPESTRY_SIZE.widthMm} x ${TAPESTRY_SIZE.heightMm} mm / ${toInches(TAPESTRY_SIZE.widthMm)} x ${toInches(TAPESTRY_SIZE.heightMm)} in)`;

// トレカの仕上がりサイズ。
export const CARD_SIZE = { widthMm: 63, heightMm: 88 } as const;
export const CARD_SIZE_LABEL = `${CARD_SIZE.widthMm} x ${CARD_SIZE.heightMm} mm / ${toInches(CARD_SIZE.widthMm)} x ${toInches(CARD_SIZE.heightMm)} in`;

// アクスタのサイズ。約 5cm から選べ、10cm 級までがセット価格に含まれる。
// それより大きいサイズはオプションで、料金は「5個すべてをそのサイズにする」セット単位。
export const STAND_SIZES_CM = { min: 5, included: 10, medium: 15, large: 20, extraLarge: 30 } as const;
function cmLabel(cm: number): string {
  return `about ${cm} cm / ${toInches(cm * 10, 0)} in`;
}
export const STAND_MIN_SIZE_LABEL = cmLabel(STAND_SIZES_CM.min);
export const STAND_INCLUDED_SIZE_LABEL = cmLabel(STAND_SIZES_CM.included);
export const STAND_MEDIUM_SIZE_LABEL = cmLabel(STAND_SIZES_CM.medium);
export const STAND_LARGE_SIZE_LABEL = cmLabel(STAND_SIZES_CM.large);
export const STAND_EXTRA_LARGE_SIZE_LABEL = cmLabel(STAND_SIZES_CM.extraLarge);

export const DIGITAL_CARD_DEMO_URL = "https://umanusi-card.ec-yuma.workers.dev/";

export type PackageId = "trading-card" | "acrylic-stand" | "otaku-set" | "tapestry" | "logo";

export type OptionId =
  | "cards-200"
  | "cards-500"
  | "top-loader"
  | "serial-seal"
  | "extra-stand"
  | "diorama"
  | "large-stand-15"
  | "large-stand-20"
  | "large-stand-30"
  | "express";

/** 追加料金の単位。"stand" は 1 個ごと、"set" は 5 個すべてに対して 1 回、"order" は注文 1 件につき 1 回。 */
export type OptionUnit = "stand" | "set" | "order";

export const OPTION_UNIT_LABEL: Record<OptionUnit, string> = {
  stand: "each",
  set: "per set",
  order: "per order",
};

export interface PackageOption {
  id: OptionId;
  name: string;
  detail: string;
  /** 追加料金（USD）。null は個別見積り。 */
  priceUsd: number | null;
  /** 料金がかかる単位。商品の数量が増えるのか、1 回だけの追加なのかを明示するために使う。 */
  unit: OptionUnit;
}

export interface Package {
  id: PackageId;
  /** 馬番風の通し番号（表示用） */
  number: number;
  name: string;
  path: string;
  priceUsd: number;
  /** true のとき "from $X" と表示する */
  priceFrom: boolean;
  /** 配送を伴う商品か（false はデータ納品） */
  physical: boolean;
  oneLine: string;
  includes: string[];
  optionIds: OptionId[];
  image: string;
  imageAlt: string;
}

export const OPTIONS: Record<OptionId, PackageOption> = {
  "cards-200": {
    id: "cards-200",
    name: "200 cards instead of 100",
    detail: "Same design, 200 cards in total (not 200 extra).",
    priceUsd: 15,
    unit: "order",
  },
  "cards-500": {
    id: "cards-500",
    name: "500 cards instead of 100",
    detail: "Same design, 500 cards in total (not 500 extra).",
    priceUsd: 35,
    unit: "order",
  },
  "top-loader": {
    id: "top-loader",
    name: "Top loader",
    detail: "A rigid top loader for your showpiece card.",
    priceUsd: 10,
    unit: "order",
  },
  "serial-seal": {
    id: "serial-seal",
    name: "Serial-numbered seal",
    detail: "A numbered holographic seal that closes the top loader.",
    priceUsd: 15,
    unit: "order",
  },
  "extra-stand": {
    id: "extra-stand",
    name: "Extra acrylic stands",
    detail: "Each one adds one more stand of the same design to the five in the set (5 + n stands in total).",
    priceUsd: 12,
    unit: "stand",
  },
  diorama: {
    id: "diorama",
    name: "Diorama type",
    detail:
      "A layered scene built from your photograph: the main figure, plus optional plates such as the results board and a record plate with the horse's name, pedigree, date and race. Everything is cut within one sheet, so fewer elements mean a larger main figure. Priced per set, not per stand.",
    priceUsd: 30,
    unit: "set",
  },
  "large-stand-15": {
    id: "large-stand-15",
    name: `Medium size (${STAND_MEDIUM_SIZE_LABEL})`,
    detail: `All five stands made at ${STAND_MEDIUM_SIZE_LABEL}. Priced per set, not per stand.`,
    priceUsd: 30,
    unit: "set",
  },
  "large-stand-20": {
    id: "large-stand-20",
    name: `Large size (${STAND_LARGE_SIZE_LABEL})`,
    detail: `All five stands made at ${STAND_LARGE_SIZE_LABEL}. Priced per set, not per stand.`,
    priceUsd: 60,
    unit: "set",
  },
  "large-stand-30": {
    id: "large-stand-30",
    name: `Extra-large size (${STAND_EXTRA_LARGE_SIZE_LABEL})`,
    detail: `All five stands made at ${STAND_EXTRA_LARGE_SIZE_LABEL}. Priced to your order.`,
    priceUsd: null,
    unit: "set",
  },
  express: {
    id: "express",
    name: "Express shipping",
    detail: "Faster tracked delivery in place of standard shipping.",
    priceUsd: 25,
    unit: "order",
  },
};

export const PACKAGES: Package[] = [
  {
    id: "trading-card",
    number: 1,
    name: "Trading Card Pack",
    path: "/en/items/trading-card",
    priceUsd: 159,
    priceFrom: false,
    physical: true,
    oneLine: "Your horse, printed like a star athlete. 100 holographic cards with palmares and pedigree.",
    includes: [
      "One card design by a racehorse owner and designer",
      `100 holographic trading cards (${CARD_SIZE_LABEL})`,
      "Racing record and pedigree set on the card",
      "Digital proof with two revision rounds",
      "A Digital Edition of your own horse's card",
      "Standard tracked international shipping",
    ],
    optionIds: ["cards-200", "cards-500", "top-loader", "serial-seal", "express"],
    image: "/portfolio-age-runner-card.webp",
    imageAlt: "A signed holographic trading card of the racehorse Age Runner",
  },
  {
    id: "acrylic-stand",
    number: 2,
    name: "Acrylic Stand Set",
    path: "/en/items/acrylic-stand",
    priceUsd: 149,
    priceFrom: false,
    physical: true,
    oneLine: "Your winner's circle, standing on your desk. A set of five acrylic stands cut from your photograph.",
    includes: [
      "One stand design by a racehorse owner and designer",
      "Five acrylic stands of that design",
      `Your choice of size, from ${STAND_MIN_SIZE_LABEL} up to ${STAND_INCLUDED_SIZE_LABEL}`,
      "Your horse cut out from your own photograph",
      "Digital proof with two revision rounds",
      "Standard tracked international shipping",
    ],
    optionIds: ["extra-stand", "diorama", "large-stand-15", "large-stand-20", "large-stand-30", "express"],
    image: "/portfolio-firmarpoint-stand.webp",
    imageAlt: "An acrylic stand of the racehorse Fermat Point with its jockey and handler in the winner's circle",
  },
  {
    id: "otaku-set",
    number: 3,
    name: "OTAKU SET",
    path: "/en/items/otaku-set",
    priceUsd: 229,
    priceFrom: false,
    physical: true,
    oneLine: "Acrylic stands, trading cards and stickers. The full fan set, of your own horse.",
    includes: [
      "Five acrylic stands",
      "100 holographic trading cards",
      "Stickers",
      "Designs by a racehorse owner and designer",
      "Digital proof with two revision rounds",
      "Standard tracked international shipping",
    ],
    optionIds: ["cards-200", "cards-500", "extra-stand", "express"],
    image: "/portfolio-firmarpoint-stand.webp",
    imageAlt: "An acrylic stand of the racehorse Fermat Point, part of a fan set",
  },
  {
    id: "tapestry",
    number: 4,
    name: "Winner's Tapestry",
    path: "/en/items/tapestry",
    priceUsd: 149,
    priceFrom: false,
    physical: true,
    oneLine: `Your winning photograph, designed as a ${TAPESTRY_SIZE_LABEL} fabric tapestry in the Japanese style. No frame needed.`,
    includes: [
      "One tapestry design by a racehorse owner and designer",
      `One ${TAPESTRY_SIZE_LABEL} fabric tapestry, ready to hang`,
      "Your horse's name set large in katakana",
      "A racing-record table in the design if you want one, at no extra charge",
      "Digital proof with two revision rounds",
      "Standard tracked international shipping",
    ],
    optionIds: ["express"],
    image: "/en/tapestry-b2.webp",
    imageAlt:
      "Design concept for a B2 fabric tapestry: a galloping racehorse and jockey, with the horse's name set large in vertical katakana and in capitals along the bottom",
  },
  {
    id: "logo",
    number: 5,
    name: "Logo design",
    path: "/en/logo",
    priceUsd: 199,
    priceFrom: true,
    physical: false,
    oneLine: "A logo for owners, stables and syndicates. Delivered as files, with no shipping and no duties.",
    includes: [
      "Logo design by a racehorse owner and designer",
      "Digital proof with two revision rounds",
      "Final files delivered by email",
    ],
    optionIds: [],
    image: "/ogp.png",
    imageAlt: "",
  },
];

// 決済まわりの表記はここだけで管理する。現在は Stripe（カード決済）。
export const PAYMENT_PROVIDER = "Stripe";
/** 「何で払えるか」。"You can pay ___." "Payment ___" の形で使う。 */
export const PAYMENT_METHODS_PHRASE = "by card, Apple Pay or Google Pay";
/** 配送先住所を入力してもらう場所。"taken on ___" の形で使う。 */
export const PAYMENT_CHECKOUT_PHRASE = `the ${PAYMENT_PROVIDER} checkout page`;

// 決済リンク（Stripe Payment Link など）。空文字の間は CTA が注文フォーム（/en/order）に向く。
// URL を入れるとそのパッケージの CTA が決済ボタンに切り替わる。
export const PAYMENT_LINKS: Record<PackageId, string> = {
  "trading-card": "",
  "acrylic-stand": "",
  "otaku-set": "",
  tapestry: "",
  logo: "",
};

// 注文フォームで選べる、パッケージ以外の問い合わせ種別。
export const ENQUIRY_TYPES = [
  { id: "syndicate", name: "Club or syndicate quote" },
  { id: "social-graphics", name: "Social media graphics" },
] as const;

export type EnquiryId = (typeof ENQUIRY_TYPES)[number]["id"];

export const ORDER_PATH = "/en/order";

/** 実在する英語ページ（パッケージ以外）。404 ページと llms.txt の「URL を推測しないで」案内で共有する。 */
export const SITE_PAGES = [
  { path: "/en", name: "Home" },
  { path: "/en/items", name: "All items" },
  { path: "/en/prices", name: "Prices and options" },
  { path: "/en/order", name: "Start an order or ask for a club quote" },
  { path: "/en/contact", name: "Contact" },
  { path: "/en/terms", name: "Terms of sale" },
  { path: "/en/privacy", name: "Privacy" },
] as const;

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function formatPackagePrice(pkg: Package): string {
  return pkg.priceFrom ? `from ${formatUsd(pkg.priceUsd)}` : formatUsd(pkg.priceUsd);
}

export function formatOptionPrice(option: PackageOption): string {
  if (option.priceUsd === null) return "Quoted with your order";
  const unit = option.unit === "order" ? "" : ` ${OPTION_UNIT_LABEL[option.unit]}`;
  return `+${formatUsd(option.priceUsd)}${unit}`;
}

export function getPackage(id: string): Package | undefined {
  return PACKAGES.find((pkg) => pkg.id === id);
}

export function getOptions(pkg: Package): PackageOption[] {
  return pkg.optionIds.map((id) => OPTIONS[id]);
}

export function orderHref(id: PackageId | EnquiryId): string {
  return `${ORDER_PATH}?package=${id}`;
}

export function orderChoiceName(id: string): string | undefined {
  return getPackage(id)?.name ?? ENQUIRY_TYPES.find((type) => type.id === id)?.name;
}

export const REGION_SENTENCE = "the United States and Australia";

export const PRICE_BASIS =
  "Prices are in US dollars and include design, production and standard tracked international shipping. For orders to the United States, duties are included in the price.";

export const LEAD_TIME_SENTENCE = `Most orders ship in ${LEAD_TIME_WEEKS.min}–${LEAD_TIME_WEEKS.max} weeks.`;

/** 標準価格は小ロット注文向け。シンジケート等の大口は数量・仕様に応じた個別見積り（割引率や単価表は公開しない）。 */
export const BULK_QUOTE_NOTE =
  "The prices shown are for standard small-lot orders. For syndicates, racing clubs and larger quantities, we offer custom quotes based on order volume, specifications and production requirements. Please contact us for a tailored proposal.";

/** 大口注文の進め方（llms.txt 用）。サイト上の注文フォームや Stripe 決済を経由する必要はない。 */
export const BULK_ORDER_POINTS = [
  "The syndicate or club collects its members' requests and places one order, and pays, as the organisation.",
  "Quantity, specifications and production conditions determine the price and the production terms; each order is quoted individually.",
  "Larger orders do not need the standard order form or Stripe checkout. We handle them by direct conversation, with invoice payment and made-to-order production as options.",
  `To start, send a club quote enquiry at ${SITE_URL}/en/order?package=syndicate or use the contact form at ${SITE_URL}/en/contact.`,
] as const;
