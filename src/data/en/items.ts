import {
  OPTIONS,
  STAND_EXTRA_LARGE_SIZE_LABEL,
  STAND_INCLUDED_SIZE_LABEL,
  STAND_MEDIUM_SIZE_LABEL,
  STAND_LARGE_SIZE_LABEL,
  STAND_MIN_SIZE_LABEL,
  TAPESTRY_SIZE_LABEL,
  formatOptionPrice,
  type PackageId,
} from "./catalog";
import type { EnFaq } from "./faq";

export type ItemSlug = Exclude<PackageId, "logo">;

export interface RecordRow {
  label: string;
  value: string;
}

export interface EnItemContent {
  slug: ItemSlug;
  metaTitle: string;
  metaDescription: string;
  /** 馬主が AI に聞く質問の形の見出し */
  h1: string;
  /** キャッチ（商品の一言） */
  tagline: string;
  /** 質問への回答として完結する宣言文 */
  answer: string;
  body: string[];
  /** 作例に載っている実際の記録（写真から読み取れる範囲） */
  sample?: {
    heading: string;
    note: string;
    katakana: string;
    romanName: string;
    saddleNumber?: string;
    rows: RecordRow[];
  };
  needHeading: string;
  need: string[];
  faq: EnFaq[];
}

export const EN_ITEMS: Record<ItemSlug, EnItemContent> = {
  "trading-card": {
    slug: "trading-card",
    metaTitle: "Custom trading cards of your own racehorse",
    metaDescription:
      "Holographic trading cards of your own racehorse, designed in Japan by a racehorse owner from your photographs, racing record and pedigree. 100 cards, design and international shipping included.",
    h1: "Can I get trading cards made of my own racehorse?",
    tagline: "Your horse, printed like a star athlete.",
    answer:
      "Yes. UMANUSI Design makes holographic trading cards of your own racehorse. A designer who owns racehorses builds the card from your photographs, your horse's racing record and its pedigree, shows you a digital proof, and prints 100 cards in Japan.",
    body: [
      "This is not a template you fill in yourself. Each card is laid out by hand around one horse: the photograph, the palmares, the pedigree, the day and the course.",
      "Every Trading Card Pack order comes with a Digital Edition of your own horse's card. Tilt it and the hologram moves, and a reveal experience shows the card the way a collector first sees it.",
    ],
    sample: {
      heading: "What goes on the card",
      note: "From a card we made. The record is set on the card itself.",
      katakana: "エイジランナー",
      romanName: "Age Runner",
      rows: [
        { label: "Horse", value: "Age Runner" },
        { label: "Date", value: "22 Aug 2024" },
        { label: "Course", value: "Nagoya" },
        { label: "Surface / distance", value: "Dirt 1400 m" },
        { label: "Class", value: "3-year-olds, Class 11" },
        { label: "Jockey", value: "Takahiro Imai" },
      ],
    },
    needHeading: "What do you need from me?",
    need: [
      "Photographs of your horse that you have the right to use",
      "Your horse's name and racing record",
      "Pedigree details you want on the card",
    ],
    faq: [
      {
        question: "How many cards are in an order?",
        answer:
          "100 holographic cards of one design. You can raise that to 200 or 500 cards as an option.",
      },
      {
        question: "Do the cards come in sealed packs?",
        answer:
          "No. A standard order is 100 loose cards of your design. Pack production is only considered for large syndicate orders, which are quoted individually.",
      },
      {
        question: "What is the Digital Edition?",
        answer:
          "A digital version of your own horse's card. It tilts and shines like the printed hologram, and you can open it with a reveal experience.",
      },
    ],
  },
  "acrylic-stand": {
    slug: "acrylic-stand",
    metaTitle: "Custom acrylic stand of your racehorse",
    metaDescription:
      "An acrylic stand set made from your own racehorse photograph, designed in Japan by a racehorse owner. Five stands, design and international shipping included.",
    h1: "Can I get an acrylic stand made from my horse's photo?",
    tagline: "Your winner's circle, standing on your desk.",
    answer:
      "Yes. Send us your photograph and UMANUSI Design cuts your horse out of it and finishes it as an acrylic stand on a saddlecloth-style base. The Acrylic Stand Set is five stands of one design, designed by a racehorse owner and made in Japan.",
    body: [
      "An acrylic stand — an akusta — is how fans in Japan keep the athletes they follow on a desk or a shelf. We make it of your own horse, from your own photograph.",
      "The diorama type is a layered scene built from your photograph: the main figure, plus optional plates such as the results board and a record plate with the horse's name, pedigree, date and race. Everything is cut within one sheet, so fewer elements mean a larger main figure.",
    ],
    sample: {
      heading: "What goes on the base",
      note: "From a stand we made. The base carries the day.",
      katakana: "フェルマーポイント",
      romanName: "Fermat Point",
      saddleNumber: "4",
      rows: [
        { label: "Horse", value: "Fermat Point" },
        { label: "Result", value: "1st" },
        { label: "Date", value: "30 Mar 2025" },
        { label: "Course", value: "Kanazawa" },
        { label: "Race", value: "Race 5" },
        { label: "Jockey", value: "Yuma Shibata" },
      ],
    },
    needHeading: "What do you need from me?",
    need: [
      "A photograph of your horse that you have the right to use — a winner's circle or finish photo works well",
      "Your horse's name",
      "For the diorama type: which plates you would like (results board, record plate), and for the record plate the horse's name, pedigree, date and race",
    ],
    faq: [
      {
        question: "How many stands are in the set?",
        answer: "Five stands of one design. Extra stands of the same design can be added one at a time.",
      },
      {
        question: "What is the diorama type?",
        answer:
          `A layered scene built from your photograph: the main figure, plus optional plates such as the results board and a record plate with the horse's name, pedigree, date and race. Everything is cut within one sheet, so fewer elements mean a larger main figure. It is ${formatOptionPrice(OPTIONS.diorama)} for the set, with all five stands made as the diorama type.`,
      },
      {
        question: "What size are the stands?",
        answer: `You choose. Any size from ${STAND_MIN_SIZE_LABEL} up to ${STAND_INCLUDED_SIZE_LABEL} is included in the set price, and we confirm yours by email.`,
      },
      {
        question: "Can I order a larger stand?",
        answer: `Yes. The medium size (${STAND_MEDIUM_SIZE_LABEL}) is ${formatOptionPrice(OPTIONS["large-stand-15"])} and the large size (${STAND_LARGE_SIZE_LABEL}) is ${formatOptionPrice(OPTIONS["large-stand-20"])}. Each is one price for the set: all five stands are made at that size. The extra-large size (${STAND_EXTRA_LARGE_SIZE_LABEL}) is quoted with your order.`,
      },
    ],
  },
  "otaku-set": {
    slug: "otaku-set",
    metaTitle: "OTAKU SET — the full fan set of your own racehorse",
    metaDescription:
      "Acrylic stands, holographic trading cards and stickers of your own racehorse in one set, designed in Japan by a racehorse owner. Design and international shipping included.",
    h1: "What is the best gift set for a racehorse owner?",
    tagline: "The full fan set, of your own horse.",
    answer:
      "The OTAKU SET is a complete fan set of one racehorse: five acrylic stands, 100 holographic trading cards and stickers, all designed by a racehorse owner from your photographs and your horse's record, and made in Japan.",
    body: [
      "In Japan an otaku is a devoted fan, and a fan set is how that devotion is kept: something to stand on the desk, something to hand to friends, something to stick on a notebook. This is that set — for the horse you own.",
      "The cards and the stands are flat and light, so the whole set travels in one parcel.",
    ],
    needHeading: "What do you need from me?",
    need: [
      "Photographs of your horse that you have the right to use",
      "Your horse's name, racing record and pedigree details",
    ],
    faq: [
      {
        question: "What is in the OTAKU SET?",
        answer: "Five acrylic stands, 100 holographic trading cards and stickers, with the design work included.",
      },
      {
        question: "Can I add more cards or stands?",
        answer: "Yes. You can raise the cards to 200 or 500, and add extra stands one at a time: each extra stand adds one to the five in the set.",
      },
      {
        question: "Is this a good gift for a syndicate member?",
        answer:
          "Yes. A club can collect its members' requests and place one order, quoted to your numbers. Individual members can also order at the standard price.",
      },
    ],
  },
  tapestry: {
    slug: "tapestry",
    metaTitle: "Winner's Tapestry — your winning photo as a Japanese fabric tapestry",
    metaDescription:
      `Your winning photograph designed as a ${TAPESTRY_SIZE_LABEL} fabric tapestry in the Japanese style, with the horse's name in katakana. Designed by a racehorse owner in Japan. No frame needed.`,
    h1: "How can I display my horse's winning photo without a frame?",
    tagline: "Hang it as it arrives.",
    answer:
      `As a tapestry. UMANUSI Design turns your winning photograph into a ${TAPESTRY_SIZE_LABEL} fabric tapestry in the Japanese style, designed by a racehorse owner with your horse's name set large in katakana. A racing-record table can be added to the design at no extra charge. It needs no frame.`,
    body: [
      "A B2 tapestry is the wall format of Japanese fan culture: printed fabric on a rod, light enough to fold into a parcel and ready to hang the day it arrives.",
      "The image on this page is a design concept. The Winner's Tapestry is a new item for us, and we will show you a proof of your own design before anything is made.",
    ],
    sample: {
      heading: "What goes on the tapestry",
      note: "The names and figures in the concept are fictional. Yours come from your horse's record.",
      katakana: "カザグルマ",
      romanName: "Design concept",
      rows: [
        { label: "Size", value: TAPESTRY_SIZE_LABEL },
        { label: "Name", value: "Set large in katakana" },
        { label: "Picture", value: "Designed from your winning photograph" },
        { label: "Record table", value: "Optional, no extra charge: age and sex, pedigree, career record" },
        { label: "Connections", value: "Optional: trainer and jockey" },
      ],
    },
    needHeading: "What do you need from me?",
    need: [
      "Your winning photograph, with the right to use it",
      "Your horse's name, so we can set it in katakana",
      "If you want a record table: the record to put in it",
    ],
    faq: [
      {
        question: "What size is the tapestry?",
        answer: `${TAPESTRY_SIZE_LABEL}, portrait.`,
      },
      {
        question: "Does the tapestry need a frame?",
        answer: "No. It is made to hang as it arrives.",
      },
      {
        question: "Can the tapestry include my horse's racing record?",
        answer:
          "Yes, if you want it. A racing-record table can be set into the design at no extra charge. The design also works without one, as in the concept on this page.",
      },
      {
        question: "Why is the name written in katakana?",
        answer:
          "Katakana is the script Japanese racing uses for horse names. We set your horse's name in it as the main typography of the design.",
      },
      {
        question: "Is the picture on this page a real tapestry?",
        answer:
          "No. It is a design concept. We show you a digital proof of your own design before production.",
      },
    ],
  },
};

export const ITEM_SLUGS = Object.keys(EN_ITEMS) as ItemSlug[];
