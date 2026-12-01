import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { enMetadata } from "@/lib/enMetadata";
import { graph, organizationJsonLd, serviceJsonLd } from "@/lib/enJsonLd";
import { LOGO_PAGE } from "@/data/en/copy";
import { formatPackagePrice, getPackage } from "@/data/en/catalog";
import { JsonLd } from "@/components/en/JsonLd";
import { OrderCta } from "@/components/en/OrderCta";
import { PackagePriceTable } from "@/components/en/PriceTable";
import { Hanko, SaddleNumber } from "@/components/en/Motifs";

const logo = getPackage("logo");

export const metadata = enMetadata({
  title: LOGO_PAGE.metaTitle,
  description: `${LOGO_PAGE.metaDescriptionPrefix} ${logo ? `Logo design ${formatPackagePrice(logo)} USD.` : ""} ${LOGO_PAGE.metaDescriptionSuffix}`,
  path: "/en/logo",
});

export default function EnLogoPage() {
  if (!logo) notFound();

  return (
    <main className="w-full bg-white pt-20">
      <JsonLd data={graph(organizationJsonLd(), serviceJsonLd(logo, LOGO_PAGE.lead))} />
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[900px] px-4">
          <Link href="/en#packages" className="mb-6 inline-block text-sm text-gray-500 hover:text-red-600">
            ← All packages
          </Link>

          <div className="flex items-start gap-4">
            <SaddleNumber number={logo.number} className="h-14 w-14 flex-none text-3xl" />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-red-600">{logo.name}</p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900 md:text-4xl md:leading-tight">{LOGO_PAGE.h1}</h1>
            </div>
          </div>
          <p className="mt-6 text-lg leading-8 text-gray-800">{LOGO_PAGE.lead}</p>

          <div className="mt-10 border-y-2 border-gray-900 py-8">
            <div className="flex items-start justify-between gap-6">
              <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-6xl font-bold tabular-nums tracking-tight text-gray-900 md:text-7xl">
                  {formatPackagePrice(logo)}
                </span>
                <span className="text-sm text-gray-500">USD · delivered as files</span>
              </p>
              <Hanko />
            </div>
            <p className="mt-4 text-sm leading-6 text-gray-600">{LOGO_PAGE.priceNote}</p>
            <div className="mt-6">
              <OrderCta location="en_logo" packageId="logo" />
            </div>
          </div>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">What is included in logo design?</h2>
          <div className="mt-5">
            <PackagePriceTable pkg={logo} />
          </div>
          <ul className="mt-6 border-t-2 border-gray-900">
            {LOGO_PAGE.points.map((point) => (
              <li key={point} className="border-b border-gray-300 py-3 text-base text-gray-800">
                {point}
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">{LOGO_PAGE.socialHeading}</h2>
          <p className="mt-4 text-base leading-7 text-gray-700">{LOGO_PAGE.socialBody}</p>
          <div className="mt-6">
            <OrderCta
              location="en_logo_social"
              packageId="social-graphics"
              variant="outline"
              label="Ask about social media graphics"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
