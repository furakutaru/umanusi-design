import {
  LEAD_TIME_SENTENCE,
  REGION_SENTENCE,
  REVISION_ROUNDS,
} from "./catalog";

export interface EnFaq {
  question: string;
  answer: string;
}

// トップページの FAQ。表示と FAQPage JSON-LD の両方がこの配列を使う。
export const HOME_FAQ: EnFaq[] = [
  {
    question: "Do you ship to my country?",
    answer: `We currently ship to ${REGION_SENTENCE}. Prices include standard tracked shipping; US duties are included in the price.`,
  },
  {
    question: "Can I see the design before it is printed?",
    answer: `Always. Nothing goes to print without your approval of the digital proof. ${REVISION_ROUNDS === 2 ? "Two" : REVISION_ROUNDS} revision rounds are included.`,
  },
  {
    question: "How do I pay?",
    answer:
      "You pay on Stripe's secure checkout page when you place your order — by card, Apple Pay or Google Pay. This site does not collect your address or card details.",
  },
  {
    question: "How long does an order take?",
    answer: `${LEAD_TIME_SENTENCE} We produce in Japan and ship with tracking.`,
  },
  {
    question: "Who owns the photo rights?",
    answer:
      "You confirm you have the right to use the photos you send. We never use your horse's images for samples unless you opt in.",
  },
  {
    question: "Can I cancel or return an order?",
    answer:
      "Orders may be cancelled until design work begins. Once design work has started, an order cannot be cancelled, as every piece is made to order. Personalised items cannot be returned; if an item arrives defective, we remake it.",
  },
  {
    question: "Can I reorder?",
    answer:
      "Yes — once your design is on file, reorders start from production cost only. Just reply to our email with your order number.",
  },
  {
    question: "Do you make items of horses I do not own?",
    answer:
      "No. We make keepsakes of your own horse, from photographs you have the right to use.",
  },
];
