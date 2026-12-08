import React from "react";
import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";
import { graph, organizationJsonLd, productJsonLd, serviceJsonLd } from "@/lib/enJsonLd";
import { PRICES_PAGE } from "@/data/en/copy";
import {
  BULK_QUOTE_NOTE,
  LEAD_TIME_SENTENCE,
  PACKAGES,
  REGION_SENTENCE,
  formatPackagePrice,
} from "@/data/en/catalog";
import { JsonLd } from "@/components/en/JsonLd";
import { OrderCta } from "@/components/en/OrderCta";
import { OptionTable, PackageTable } from "@/components/en/PriceTable";

const priceSummary = PACKAGES.map((pkg) => `${pkg.name} ${formatPackagePrice(pkg)}`).join(", ");

export const metadata = enMetadata({
  title: PRICES_PAGE.metaTitle,
  description: `${PRICES_PAGE.metaDescriptionPrefix} ${priceSummary}. ${PRICES_PAGE.metaDescriptionSuffix}`,
  path: "/en/prices",
});

const INCLUDED = [
  "Design by a racehorse owner and designer",
  "A digital proof before production, with two revision rounds",
  "Production in Japan",
  `Standard tracked shipping to ${REGION_SENTENCE} (physical items)`,
  "US duties, for orders to the United States",
];

export default function EnPricesPage() {
  return (
    <main className="w-full bg-white pt-20">
      <JsonLd
        data={graph(
          organizationJsonLd(),
          ...PACKAGES.map((pkg) => (pkg.physical ? productJsonLd(pkg, pkg.oneLine) : serviceJsonLd(pkg, pkg.oneLine)))
        )}
      />
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-black md:text-5xl md:leading-tight">{PRICES_PAGE.h1}</h1>
          <p className="mt-4 max-w-[75ch] text-base leading-7 text-gray-700 md:text-lg md:leading-8">
            {`${priceSummary}. ${PRICES_PAGE.lead}`}
          </p>
          <p className="mt-3 max-w-[75ch] text-base leading-7 text-gray-700">{BULK_QUOTE_NOTE}</p>

          <h2 className="mt-12 text-2xl font-bold text-black md:text-3xl">{PRICES_PAGE.packagesHeading}</h2>
          <div className="mt-6">
            <PackageTable caption="All UMANUSI Design packages with prices in US dollars" />
          </div>

          <h2 className="mt-12 text-2xl font-bold text-black md:text-3xl">{PRICES_PAGE.optionsHeading}</h2>
          <p className="mt-3 text-base leading-7 text-gray-700">{PRICES_PAGE.optionsLead}</p>
          <div className="mt-6">
            <OptionTable caption="All options with prices in US dollars and the packages they apply to" />
          </div>

          <h2 className="mt-12 text-2xl font-bold text-black md:text-3xl">{PRICES_PAGE.termsHeading}</h2>
          <ul className="mt-6 border-t-2 border-gray-900">
            {INCLUDED.map((item) => (
              <li key={item} className="border-b border-gray-300 py-3 text-base text-gray-800">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-base leading-7 text-gray-700">
            {LEAD_TIME_SENTENCE} Orders may be cancelled until design work begins. Personalised items cannot be returned; a defective item is remade. See the{" "}
            <Link href="/en/terms" className="font-bold text-red-600 underline underline-offset-4">
              terms of sale
            </Link>
            .
          </p>

          <div className="mt-10">
            <OrderCta location="en_prices" />
          </div>
        </div>
      </section>
    </main>
  );
}
