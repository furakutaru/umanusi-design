import {
  CURRENCY,
  LEAD_TIME_WEEKS,
  REGIONS,
  SCHEMA_AVAILABILITY,
  SITE_URL,
  type Package,
} from "@/data/en/catalog";
import type { EnFaq } from "@/data/en/faq";

const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "UMANUSI Design",
  alternateName: ["馬主デザイン", "UMANUSI Design — Racehorse Keepsakes from Japan"],
  url: SITE_URL,
  logo: `${SITE_URL}/logo_long.png`,
};

const REGION_CODES = REGIONS.map((region) => region.code);

function offerFor(pkg: Package) {
  const offer: Record<string, unknown> = {
    "@type": "Offer",
    url: `${SITE_URL}${pkg.path}`,
    priceCurrency: CURRENCY,
    price: pkg.priceUsd,
    availability: SCHEMA_AVAILABILITY,
    eligibleRegion: REGION_CODES.map((code) => ({ "@type": "Country", name: code })),
    seller: { "@id": ORGANIZATION["@id"] },
  };

  if (pkg.physical) {
    offer.shippingDetails = {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: 0, currency: CURRENCY },
      shippingDestination: {
        "@type": "DefinedRegion",
        addressCountry: REGION_CODES,
      },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: {
          "@type": "QuantitativeValue",
          minValue: LEAD_TIME_WEEKS.min * 7,
          maxValue: LEAD_TIME_WEEKS.max * 7,
          unitCode: "DAY",
        },
      },
    };
    offer.hasMerchantReturnPolicy = {
      "@type": "MerchantReturnPolicy",
      applicableCountry: REGION_CODES,
      returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
    };
  }

  return offer;
}

export function productJsonLd(pkg: Package, description: string) {
  return {
    "@type": "Product",
    "@id": `${SITE_URL}${pkg.path}#product`,
    name: pkg.name,
    description,
    image: `${SITE_URL}${pkg.image}`,
    brand: { "@type": "Brand", name: "UMANUSI Design" },
    offers: offerFor(pkg),
  };
}

export function serviceJsonLd(pkg: Package, description: string) {
  return {
    "@type": "Service",
    "@id": `${SITE_URL}${pkg.path}#service`,
    name: pkg.name,
    description,
    provider: { "@id": ORGANIZATION["@id"] },
    areaServed: REGION_CODES.map((code) => ({ "@type": "Country", name: code })),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}${pkg.path}`,
      priceCurrency: CURRENCY,
      priceSpecification: {
        "@type": "PriceSpecification",
        priceCurrency: CURRENCY,
        minPrice: pkg.priceUsd,
      },
    },
  };
}

export function faqJsonLd(faqs: EnFaq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function organizationJsonLd() {
  return ORGANIZATION;
}

export function graph(...nodes: Record<string, unknown>[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

// </script> での切断を防ぐため "<" をエスケープして埋め込む。
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
