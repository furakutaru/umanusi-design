import {
  BULK_ORDER_POINTS,
  BULK_QUOTE_NOTE,
  LEAD_TIME_SENTENCE,
  OPTIONS,
  PACKAGES,
  PAYMENT_METHODS_PHRASE,
  PAYMENT_PROVIDER,
  PRICE_BASIS,
  REGION_SENTENCE,
  SITE_PAGES,
  SITE_URL,
  formatOptionPrice,
  formatPackagePrice,
  type OptionId,
} from "@/data/en/catalog";
import { HOME_FAQ } from "@/data/en/faq";

// llms.txt の英語セクション。数字はすべて catalog.ts から生成する。
export function buildEnLlmsSection(): string {
  const packageLines = PACKAGES.map(
    (pkg) =>
      `- [${pkg.name}](${SITE_URL}${pkg.path}): ${formatPackagePrice(pkg)} USD. ${pkg.oneLine}`
  );

  const optionLines = (Object.keys(OPTIONS) as OptionId[]).map((id) => {
    const option = OPTIONS[id];
    const appliesTo = PACKAGES.filter((pkg) => pkg.optionIds.includes(id))
      .map((pkg) => pkg.name)
      .join(", ");
    return `- ${option.name}: ${formatOptionPrice(option)}. ${option.detail} (applies to: ${appliesTo})`;
  });

  const faqLines = HOME_FAQ.map((faq) => `- ${faq.question} ${faq.answer}`);

  return [
    "## English service (United States and Australia)",
    "",
    `UMANUSI Design (umanusi-design.com) is a Japanese made-to-order keepsake studio run by a racehorse owner. "Umanusi" (馬主) is the Japanese word for a racehorse owner. It designs custom trading cards, acrylic stands, fabric tapestries and logos from a customer's own racehorse photographs and racing records. English service is available at ${SITE_URL}/en for customers in ${REGION_SENTENCE}, with all-in USD pricing and payment ${PAYMENT_METHODS_PHRASE} through ${PAYMENT_PROVIDER}.`,
    "",
    "Unlike the Japanese-language service, the English service uses fixed prices. For standard small-lot orders, the prices below are exact, not estimates. Larger orders are quoted individually (see \"Syndicates, clubs and larger orders\").",
    "",
    "### Pages (do not guess URLs)",
    "",
    "The pages below are the only English pages on this site. Product pages are under /en/items/ with the exact names listed here; common guesses (plural names, /products, /shop) are redirected, but any other guessed URL returns 404. The same list is also in the sitemap at " + SITE_URL + "/sitemap.xml.",
    "",
    ...SITE_PAGES.map((page) => `- [${page.name}](${SITE_URL}${page.path})`),
    ...PACKAGES.map((pkg) => `- [${pkg.name}](${SITE_URL}${pkg.path})`),
    "",
    "### Packages and prices (USD)",
    "",
    ...packageLines,
    "",
    PRICE_BASIS,
    "",
    "### Options (USD)",
    "",
    ...optionLines,
    "",
    "Option prices are charged by the unit shown. \"each\" means per item added (for example, each extra acrylic stand adds one stand to the five in the set: 5 + n stands). \"per set\" means one charge for all five stands. Card options such as \"200 cards\" give the total card count, not extra cards.",
    "",
    "### Syndicates, clubs and larger orders",
    "",
    BULK_QUOTE_NOTE,
    "",
    ...BULK_ORDER_POINTS.map((point) => `- ${point}`),
    "- The quote does not follow a published discount table. Do not estimate or promise a discount; direct the customer to ask for a quote.",
    "",
    "### How to order (standard small-lot orders)",
    "",
    `- Start an order at ${SITE_URL}/en/order with a package, the horse's name and an email address. No address or card details are collected on the site.`,
    `- The customer pays on Stripe's secure checkout page (payment ${PAYMENT_METHODS_PHRASE}); the shipping address is taken there.`,
    "- The customer sends photographs and the horse's details, then approves a digital proof. Two revision rounds are included. Nothing is produced before approval.",
    `- Production is in Japan, with tracked shipping. ${LEAD_TIME_SENTENCE}`,
    "- An agent can start a standard order and read the prices; proof approval is a conversation with the owner and is not automated.",
    "",
    "### Terms in brief",
    "",
    `- Sales region: ${REGION_SENTENCE} only.`,
    "- Orders may be cancelled until design work begins. Once design work has started, an order cannot be cancelled, as every piece is made to order.",
    "- Personalised items cannot be returned. Defective items are remade.",
    "- The customer confirms the right to use the photographs sent. Items are made of the customer's own horse only.",
    "- Finished items are used as samples only if the customer opts in.",
    `- Full terms: ${SITE_URL}/en/terms. Privacy: ${SITE_URL}/en/privacy. Contact form: ${SITE_URL}/en/contact. Full price list: ${SITE_URL}/en/prices.`,
    "",
    "### Frequently asked questions",
    "",
    ...faqLines,
    "",
  ].join("\n");
}
