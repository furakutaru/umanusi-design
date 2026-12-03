import React from "react";
import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";
import { graph, organizationJsonLd } from "@/lib/enJsonLd";
import { JsonLd } from "@/components/en/JsonLd";
import { OrderCta } from "@/components/en/OrderCta";
import { PackageTable } from "@/components/en/PriceTable";

export const metadata = enMetadata({
  title: "All items: racehorse trading cards, acrylic stands, tapestries and logos",
  description:
    "Every UMANUSI Design item in one list: trading cards, acrylic stands, the OTAKU SET, tapestries and logo design for your own racehorse, with USD prices.",
  path: "/en/items",
});

export default function EnItemsPage() {
  return (
    <main className="w-full bg-white pt-20">
      <JsonLd data={graph(organizationJsonLd())} />
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-black md:text-5xl md:leading-tight">
            What can I order for my own racehorse?
          </h1>
          <p className="mt-4 max-w-[75ch] text-base leading-7 text-gray-700 md:text-lg md:leading-8">
            Each item has its own page with what is included, options and questions owners ask.
          </p>
          <div className="mt-8">
            <PackageTable caption="All UMANUSI Design items with prices in US dollars" />
          </div>
          <p className="mt-6">
            <Link href="/en/prices" className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700">
              See all prices and options
            </Link>
          </p>
          <div className="mt-10">
            <OrderCta location="en_items" />
          </div>
        </div>
      </section>
    </main>
  );
}
