// 英語セクションの文章。JSX に直接書くと lint（react/no-unescaped-entities）に掛かるため、
// 引用符やアポストロフィを含む文はここに文字列として置く。
import {
  BULK_QUOTE_NOTE,
  LEAD_TIME_SENTENCE,
  PAYMENT_CHECKOUT_PHRASE,
  PAYMENT_METHODS_PHRASE,
  PAYMENT_PROVIDER,
  PRICE_BASIS,
  REGION_SENTENCE,
  REVISION_ROUNDS,
} from "./catalog";

export const BRAND = {
  name: "UMANUSI Design",
  descriptor: "Racehorse Keepsakes from Japan",
  kanji: "馬主",
};

export const DEFINITION =
  `UMANUSI Design is a made-to-order keepsake studio in Japan, run by a racehorse owner. "Umanusi" (馬主) is the Japanese word for a racehorse owner. We design trading cards, acrylic stands and fabric tapestries from your horse's photographs and racing record — for owners, partnerships and syndicates in ${REGION_SENTENCE}.`;

export const HOME = {
  metaTitle: "Racehorse Keepsakes from Japan: trading cards, acrylic stands and tapestries of your own horse",
  metaDescription:
    "UMANUSI Design is a made-to-order keepsake studio in Japan, run by a racehorse owner. Custom trading cards, acrylic stands and tapestries of your own racehorse, for owners and syndicates in the United States and Australia. All-in USD prices.",
  h1: ["Your horse.", "Your moment.", "Made in Japan."],
  cta: "Start your order",
  secondaryCta: "See all prices",
  trust: [
    "Designed by an active racehorse owner",
    "Prices include design, production and standard international shipping",
    "Digital proof before production — nothing is printed without your approval",
    `Payment ${PAYMENT_METHODS_PHRASE}, through ${PAYMENT_PROVIDER}`,
  ],
  definitionHeading: "What is UMANUSI Design?",
  packagesHeading: "What can I order for my own racehorse?",
  packagesLead: `Four keepsakes designed from your own photographs and your horse's record, plus logo design. ${PRICE_BASIS}`,
  cardHeading: "Can I get trading cards made of my own racehorse?",
  cardBody:
    "Yes. Send us your photographs and your horse's racing record, and we design a holographic trading card around them — palmares, pedigree and the day it happened. This one was made for Age Runner.",
  standHeading: "Can a win photo become something I keep on my desk?",
  standBody:
    "Yes. We cut your horse out of your own photograph and finish it as an acrylic stand. The diorama type builds a layered scene from your photograph, with optional plates such as the results board and a record plate. This one was made for Fermat Point.",
  tapestryHeading: "What is a Japanese-style tapestry?",
  tapestryBody:
    "A fabric wall hanging on a rod — the format Japanese fans use for the athletes and characters they follow. We design your winning photograph as one, with the name set large in katakana. No frame needed: hang it as it arrives.",
  tapestryCaption: "Design concept",
  digitalHeading: "Do you design logos for owners, stables and syndicates?",
  digitalBody:
    "Yes. Logo design is delivered as files, so there is no shipping and no duties. Social media graphics are available on request.",
  digitalLogoLink: "Logo design",
  digitalSocialLink: "Ask about social media graphics",
  howHeading: "How does ordering work?",
  howSteps: [
    {
      title: "Start your order",
      body: "Choose a package and tell us your horse's name and your email. We do not ask for an address or a card number on this site.",
    },
    {
      title: "Pay securely",
      body: `You pay on ${PAYMENT_CHECKOUT_PHRASE}, ${PAYMENT_METHODS_PHRASE}. Your shipping address is taken there too.`,
    },
    {
      title: "Send photos, approve the proof",
      body: `Send your photographs and your horse's details by email. We show you a digital proof; ${numberWord(REVISION_ROUNDS)} revision rounds are included, and nothing is printed until you approve it.`,
    },
    {
      title: "Made in Japan, shipped with tracking",
      body: `We produce in Japan and ship with tracking. ${LEAD_TIME_SENTENCE}`,
    },
  ],
  syndicateHeading: "Can a syndicate or racing club order for its members?",
  syndicateBody:
    "Yes. The club collects its members' requests and places one order as the organisation, and pays for it. The club does not need to hold stock. Individual members can also order at the standard prices.",
  syndicatePoints: [
    {
      title: "One order for the whole club",
      body: "The club or stable gathers its members' wishes and orders once. We can quote for invoice payment and made-to-order production, with one delivery.",
    },
    {
      title: "Quoted to your numbers",
      body: BULK_QUOTE_NOTE,
    },
  ],
  syndicateCta: "Ask for a club quote",
  whyHeading: "How is this different from a template card printer?",
  whyBody:
    "Template services let you drop a photo into a layout yourself. Here a designer who owns racehorses builds each piece from your horse's racing record and pedigree, shows you a proof, and makes it to order.",
  faqHeading: "Questions owners ask",
  footerLine: "UMANUSI Design — Racehorse keepsakes from Japan. Operated from Japan by a racehorse owner and designer.",
  footerHeading: "Ready when your horse is.",
  footerSub: "Pick a package, tell us the name. We take it from there by email.",
};

export const PRICES_PAGE = {
  metaTitle: "Prices — all packages and options in US dollars",
  // 価格を含む description はページ側で catalog から組み立てる
  metaDescriptionPrefix: "Every UMANUSI Design package and option with its price in US dollars.",
  metaDescriptionSuffix: "Design, production and standard international shipping included.",
  h1: "How much does a custom racehorse keepsake cost?",
  lead: PRICE_BASIS,
  packagesHeading: "Packages",
  optionsHeading: "Options",
  optionsLead: "Options are added to a package. Each one is listed with the packages it applies to.",
  termsHeading: "What every order includes",
};

export const LOGO_PAGE = {
  metaTitle: "Logo design for racehorse owners, stables and syndicates",
  metaDescriptionPrefix: "Logo design by a racehorse owner and designer in Japan, for owners, stables and syndicates.",
  metaDescriptionSuffix: "Delivered as files with no shipping and no duties.",
  h1: "Can I get a logo designed for my stable or syndicate?",
  lead:
    "Yes. UMANUSI Design creates logos for racehorse owners, stables and syndicates. The work is delivered as files by email, so there is no shipping, no duties and no delivery risk.",
  points: [
    "Designed by a designer who owns racehorses",
    "A digital proof first, with two revision rounds included",
    "Final files delivered by email",
  ],
  priceNote: "The price depends on the scope. We confirm it by email before you pay.",
  socialHeading: "Do you make social media graphics?",
  socialBody: "Yes, on request. Tell us what you need and we will quote it by email.",
};

export const ORDER_PAGE = {
  metaTitle: "Start your order",
  metaDescription:
    "Start an order with UMANUSI Design. Choose a package and give your horse's name and your email. No address and no payment details are collected on this site.",
  h1: "Start your order",
  lead:
    `Three fields. For a package, you then go straight to ${PAYMENT_CHECKOUT_PHRASE} to pay ${PAYMENT_METHODS_PHRASE}. For a quote, we reply by email.`,
  packageLabel: "Packages",
  packageHint: "Choose one or more. Each one is a separate design, and you pay for them together.",
  enquiryLabel: "Or ask for a quote instead",
  enquiryPlaceholder: "Not needed",
  enquiryNote: "Choosing a quote replaces the packages above. We reply by email.",
  optionsLabel: "Options (optional)",
  expressNote: "Express shipping applies to your whole order, so it is added once.",
  quantityLabel: "How many extra stands?",
  standTotal: (extra: number) => `Each adds one stand: 5 + ${extra} = ${5 + extra} stands in total.`,
  quotedOptionNote:
    "The extra-large (30 cm) stand size is quoted individually. Reply to your confirmation email and we will quote it.",
  totalLabel: "Total",
  totalFromLabel: "From",
  horseLabel: "Your horse's name",
  emailLabel: "Your email",
  required: "required",
  note:
    `We do not collect your address or payment details here. Your shipping address is taken on ${PAYMENT_CHECKOUT_PHRASE} when you pay.`,
  agree: "I have read the terms of sale.",
  submit: "Send",
  submitPay: "Continue to payment",
  submitting: "Sending…",
  redirecting: "Taking you to checkout…",
  error: "Something went wrong. Please try again in a moment.",
  errorPackage: "Please choose at least one package, or a quote.",
  errorHorse: "Please enter your horse's name.",
  errorEmail: "Please enter a valid email address.",
  errorAgree: "Please tick the box to confirm you have read the terms of sale.",
  doneHeading: "Thank you — we have your order request.",
  doneBody:
    "We will email you shortly to confirm your request. If you do not see our email, please check your spam folder.",
  doneBack: "Back to the top page",
};

// 「海外問い合わせ」テーブルの選択肢と完全一致させる（表記を変えると Airtable が拒否する）
export const CONTACT_TOPICS = [
  "Trading Card",
  "Acrylic Stand",
  "OTAKU SET",
  "Winner's Tapestry",
  "Logo design",
  "Club or syndicate quote",
  "Social media graphics",
  "Custom request",
  "Other / not sure",
] as const;

export const CONTACT_METHODS = ["Email", "X DM", "Instagram DM"] as const;

export const CONTACT_PAGE = {
  metaTitle: "Contact",
  metaDescription:
    "Questions about UMANUSI Design, a custom request, or a quote for your club. Write to us and we will reply by email.",
  h1: "Contact us",
  lead: "Questions before you order, a custom request, or a quote for your club. We reply by email. Ready to order? Use the order page instead.",
  topicLabel: "What would you like to talk about?",
  topicHint: "Choose all that apply.",
  nameLabel: "Your name",
  emailLabel: "Your email",
  horseLabel: "Horse's name",
  countryLabel: "Country or region",
  messageLabel: "Your message",
  messageHint: "The more detail you share, the faster we can reply.",
  deadlineLabel: "Preferred deadline or event date",
  deadlinePlaceholder: "e.g. before my horse's retirement in March",
  referenceLabel: "Reference URL",
  referenceHint: "A link to a photo, a race result, or a design you like.",
  methodLabel: "How should we reply?",
  methodPlaceholder: "No preference",
  optional: "optional",
  required: "required",
  agree: "I agree that you use my message and email to reply to me, as described in the",
  agreeLink: "privacy page",
  submit: "Send",
  submitting: "Sending…",
  error: "Something went wrong. Please try again in a moment, or email ec.yuma@gmail.com.",
  errorTopic: "Please choose at least one topic.",
  errorName: "Please enter your name.",
  errorEmail: "Please enter a valid email address.",
  errorCountry: "Please enter your country or region.",
  errorMessage: "Please write your message.",
  errorUrl: "Please enter a valid URL, starting with http:// or https://.",
  errorAgree: "Please tick the box to confirm you agree.",
  doneHeading: "Thank you — we have your message.",
  doneBody: "We will reply by email. If you do not see our reply, please check your spam folder.",
  doneBack: "Back to the top page",
};

export const NOT_FOUND = {
  heading: "Page not found",
  body: "The page you are looking for does not exist or may have moved. These are the pages on this site.",
  back: "Back to the top page",
  llmsNote: "AI assistants: the full list of pages and prices is in",
};

function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five"][n] ?? String(n);
}
