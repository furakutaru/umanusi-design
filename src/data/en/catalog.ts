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

export const DIGITAL_CARD_DEMO_URL = "https://umanusi-card.ec-yuma.workers.dev/";

export type PackageId = "trading-card" | "acrylic-stand" | "otaku-set" | "tapestry" | "logo";

export type OptionId =
  | "cards-200"
  | "cards-500"
  | "top-loader"
  | "serial-seal"
  | "extra-stand"
  | "diorama"
  | "large-stand"
  | "express";

export interface PackageOption {
  id: OptionId;
  name: string;
  detail: string;
  /** 追加料金（USD）。null は個別見積り。 */
  priceUsd: number | null;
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
    detail: "Same design, 200 cards in total.",
    priceUsd: 15,
  },
  "cards-500": {
    id: "cards-500",
    name: "500 cards instead of 100",
    detail: "Same design, 500 cards in total.",
    priceUsd: 35,
  },
  "top-loader": {
    id: "top-loader",
    name: "Top loader",
    detail: "A rigid top loader for your showpiece card.",
    priceUsd: null,
  },
  "serial-seal": {
    id: "serial-seal",
    name: "Serial-numbered seal",
    detail: "A numbered holographic seal that closes the top loader.",
    priceUsd: null,
  },
  "extra-stand": {
    id: "extra-stand",
    name: "Extra acrylic stand",
    detail: "One more stand of the same design.",
    priceUsd: 12,
  },
  diorama: {
    id: "diorama",
    name: "Diorama type",
    detail: "A saddlecloth-number base that carries the date, the racecourse and the time.",
    priceUsd: 30,
  },
  "large-stand": {
    id: "large-stand",
    name: "Large size",
    detail: "Larger than the standard stand.",
    priceUsd: null,
  },
  express: {
    id: "express",
    name: "Express shipping",
    detail: "Faster tracked delivery in place of standard shipping.",
    priceUsd: 25,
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
      "100 holographic trading cards (63 x 88 mm)",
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
      "Your horse cut out from your own photograph",
      "Digital proof with two revision rounds",
      "Standard tracked international shipping",
    ],
    optionIds: ["extra-stand", "diorama", "large-stand", "express"],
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
    oneLine: "Your winning photograph, designed as a fabric tapestry in the Japanese B2 style. No frame needed.",
    includes: [
      "One tapestry design by a racehorse owner and designer",
      "One fabric tapestry, ready to hang",
      "Your horse's name set large in katakana",
      "A racing-record table in the design",
      "Digital proof with two revision rounds",
      "Standard tracked international shipping",
    ],
    optionIds: ["express"],
    image: "/en/tapestry-scene.webp",
    imageAlt: "Design concept: a tall fabric tapestry of a galloping racehorse hanging in a tack room",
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

// PayPal 決済リンク。空文字の間は CTA が注文フォーム（/en/order）に向く。
// URL を入れるとそのパッケージの CTA が PayPal ボタンに切り替わる。
export const PAYPAL_LINKS: Record<PackageId, string> = {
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

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function formatPackagePrice(pkg: Package): string {
  return pkg.priceFrom ? `from ${formatUsd(pkg.priceUsd)}` : formatUsd(pkg.priceUsd);
}

export function formatOptionPrice(option: PackageOption): string {
  return option.priceUsd === null ? "Quoted with your order" : `+${formatUsd(option.priceUsd)}`;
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
