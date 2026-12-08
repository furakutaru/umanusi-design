import {
  LEAD_TIME_SENTENCE,
  PRICE_BASIS,
  REGION_SENTENCE,
} from "./catalog";

export interface TermsSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export const TERMS_META = {
  title: "Terms of sale",
  description:
    "Terms of sale for UMANUSI Design orders from the United States and Australia: lead time, proof approval, revisions, returns, shipping, photo rights and how your email address is used.",
  h1: "What are the terms of an order?",
  lead: "These terms apply to orders placed through the English pages of UMANUSI Design.",
};

export const TERMS_SECTIONS: TermsSection[] = [
  {
    id: "regions",
    heading: "Where do you sell?",
    paragraphs: [`We sell to customers in ${REGION_SENTENCE}. We do not currently ship to other countries.`],
  },
  {
    id: "prices",
    heading: "What does the price include?",
    paragraphs: [
      PRICE_BASIS,
      "Options are listed with their prices on the prices page. An option marked as quoted is confirmed by email before you pay.",
    ],
  },
  {
    id: "payment",
    heading: "How and when do I pay?",
    paragraphs: [
      `You pay when you place your order, on Stripe's secure checkout page. We accept cards, Apple Pay and Google Pay. Work starts once payment is received.`,
      "This site does not collect or store your card details or shipping address. Both are taken by Stripe when you pay; we receive your shipping address from Stripe only to send your order.",
    ],
  },
  {
    id: "lead-time",
    heading: "How long does an order take?",
    paragraphs: [`${LEAD_TIME_SENTENCE} We produce in Japan and ship with tracking.`],
  },
  {
    id: "proof",
    heading: "How does proof approval work?",
    paragraphs: [
      "We send a digital proof by email. Nothing is produced until you approve it.",
      "Two revision rounds are included in the price.",
    ],
  },
  {
    id: "returns",
    heading: "Can I return or cancel an order?",
    paragraphs: [
      "Orders may be cancelled until design work begins. Once design work has started, an order cannot be cancelled, as every piece is made to order.",
      "Every item is personalised and made to order, so it cannot be returned.",
      "If an item arrives defective, tell us by email and we remake it.",
    ],
  },
  {
    id: "photos",
    heading: "Who is responsible for photo rights?",
    paragraphs: [
      "You confirm that you have the right to use the photographs and names you send us. The copyright in a photograph usually belongs to the photographer, so please check before you send it.",
      "We make keepsakes of your own horse only.",
    ],
  },
  {
    id: "samples",
    heading: "Will you show my horse's items as samples?",
    paragraphs: [
      "Only if you opt in. We never use your horse's images or finished items as samples unless you tell us we may.",
    ],
  },
  {
    id: "privacy",
    heading: "How do you use my email address?",
    paragraphs: [
      "The order form asks for a package, your horse's name and your email address. We use them to reply to you about your order and for nothing else.",
    ],
  },
  {
    id: "operator",
    heading: "Who operates this service?",
    paragraphs: [
      "UMANUSI Design is operated from Japan by a racehorse owner and designer. Orders are handled by email, in English.",
    ],
  },
];
