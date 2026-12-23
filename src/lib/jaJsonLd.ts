import { SITE_URL } from "@/data/en/catalog";
import { NOTE_URL, X_URL } from "@/data/contact";
import type { FAQEntry } from "@/data/faq";
import type { Item } from "@/data/items";
import type { Work } from "@/data/works";
import { organizationJsonLd } from "@/lib/enJsonLd";
import { minPriceYen, priceText } from "@/lib/itemFacts";

// 画面に出ている内容だけを構造化する（評価・在庫・確定価格など、ページに無い情報は足さない）。

const ORGANIZATION_REF = { "@id": `${SITE_URL}/#organization` };

export function jaOrganizationJsonLd() {
  return {
    ...organizationJsonLd(),
    description:
      "馬主・厩舎・牧場のための、競馬に特化したオーダーメイドのデザイン制作サービス。現役の馬主でもあるデザイナーが運営。",
    founder: { "@type": "Person", name: "UMA", jobTitle: "馬主デザイナー", url: `${SITE_URL}/about` },
    sameAs: [X_URL, NOTE_URL],
  };
}

export function webSiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "UMANUSI Design",
    alternateName: "馬主デザイン",
    url: SITE_URL,
    publisher: ORGANIZATION_REF,
  };
}

// 1件ごとのオーダーメイドで価格は目安のため、Product ではなく Service とし、下限価格だけを示す。
export function itemJsonLd(item: Item) {
  const url = `${SITE_URL}/items/${item.id}`;
  const minPrice = minPriceYen(item);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: item.name,
    serviceType: "オーダーメイドデザイン制作",
    description: item.summary,
    url,
    ...(item.image ? { image: `${SITE_URL}${item.image}` } : {}),
    provider: ORGANIZATION_REF,
    ...(minPrice
      ? {
          offers: {
            "@type": "Offer",
            url,
            description: `参考価格（目安）: ${priceText(item)}`,
            priceSpecification: {
              "@type": "PriceSpecification",
              priceCurrency: "JPY",
              minPrice,
              valueAddedTaxIncluded: true,
            },
          },
        }
      : {}),
  };
}

export function workJsonLd(work: Work) {
  const url = `${SITE_URL}/works/${work.id}`;
  return {
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: work.title,
    description: work.description,
    url,
    image: `${SITE_URL}${work.image}`,
    creator: ORGANIZATION_REF,
  };
}

export function jaFaqJsonLd(faqs: FAQEntry[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.paragraphs.join("\n") },
    })),
  };
}

/** [表示名, パス] をトップから順に渡す（トップ自体は自動で付く） */
export function breadcrumbJsonLd(...crumbs: [name: string, path: string][]) {
  const all: [string, string][] = [["トップ", ""], ...crumbs];
  return {
    "@type": "BreadcrumbList",
    itemListElement: all.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}
