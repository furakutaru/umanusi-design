import React from "react";
import Image from "next/image";
import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";
import { faqJsonLd, graph, organizationJsonLd } from "@/lib/enJsonLd";
import { BRAND, DEFINITION, HOME } from "@/data/en/copy";
import { HOME_FAQ } from "@/data/en/faq";
import { EN_ITEMS } from "@/data/en/items";
import { formatPackagePrice, getPackage, type PackageId } from "@/data/en/catalog";
import { JsonLd } from "@/components/en/JsonLd";
import { OrderCta } from "@/components/en/OrderCta";
import { PackageTable } from "@/components/en/PriceTable";
import { HoloTiltCard } from "@/components/en/HoloTiltCard";
import { TapestrySway } from "@/components/en/TapestrySway";
import { EnFaqList, Hanko, RecordTable, SaddleNumber, VerticalKana } from "@/components/en/Motifs";

export const metadata = enMetadata({
  title: `UMANUSI Design — ${HOME.metaTitle}`,
  description: HOME.metaDescription,
  path: "/en",
  absoluteTitle: true,
});

const CONTAINER = "max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8";
const H2 = "text-3xl md:text-4xl font-bold text-black";
const BODY = "text-base text-gray-700 leading-7";

function price(id: PackageId): string {
  const pkg = getPackage(id);
  return pkg ? formatPackagePrice(pkg) : "";
}

const PriceLine = ({ id, dark = false }: { id: PackageId; dark?: boolean }) => {
  const pkg = getPackage(id);
  if (!pkg) return null;
  return (
    <p className={`mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 ${dark ? "text-white" : "text-gray-900"}`}>
      <span className="text-5xl md:text-6xl font-bold tabular-nums tracking-tight">{price(id)}</span>
      <span className={`text-sm ${dark ? "text-gray-300" : "text-gray-500"}`}>{pkg.name} · USD, shipping included</span>
    </p>
  );
};

export default function EnHomePage() {
  const card = EN_ITEMS["trading-card"];
  const stand = EN_ITEMS["acrylic-stand"];
  const tapestry = EN_ITEMS.tapestry;

  return (
    <main className="w-full bg-white">
      <JsonLd data={graph(organizationJsonLd(), faqJsonLd(HOME_FAQ))} />

      {/* Hero：実物カード＋定義文 */}
      <section className="w-full bg-neutral-900 pt-20">
        <div className={`${CONTAINER} grid grid-cols-1 items-center gap-12 py-12 md:py-20 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-400">{BRAND.descriptor}</p>
            <h1 className="mt-4 text-5xl font-bold leading-[1.02] tracking-tight text-white md:text-7xl">
              {HOME.h1.map((line, index) => (
                <span key={line} className={`block ${index === HOME.h1.length - 1 ? "text-red-500" : ""}`}>
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-[62ch] text-base leading-7 text-gray-200 md:text-lg md:leading-8">{DEFINITION}</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <OrderCta location="en_hero" />
              <Link
                href="/en/prices"
                className="text-center text-base font-bold text-white underline underline-offset-4 hover:text-red-400"
              >
                {HOME.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="flex items-stretch gap-4">
              <HoloTiltCard
                src="/portfolio-age-runner-card.webp"
                alt={getPackage("trading-card")?.imageAlt ?? ""}
                sourceWidth={1200}
                sourceHeight={924}
                crop={{ x: 226, y: 152, width: 786, height: 568 }}
                priority
                className="min-w-0 flex-1"
              />
              <VerticalKana text={card.sample?.katakana ?? ""} className="text-3xl text-white/90 md:text-4xl" />
            </div>
            <div className="mt-5 flex items-center gap-4">
              <Hanko text={BRAND.kanji} />
              <p className="text-sm leading-6 text-gray-300">
                {card.sample?.romanName} · a trading card we designed and printed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="w-full border-b border-gray-200 bg-white">
        <ul className={`${CONTAINER} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`}>
          {HOME.trust.map((item) => (
            <li
              key={item}
              className="border-b border-gray-200 py-5 text-sm font-semibold leading-6 text-gray-800 last:border-b-0 sm:px-4 lg:border-b-0 lg:border-l lg:first:border-l-0 lg:first:pl-0"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* パッケージ一覧（出馬表） */}
      <section id="packages" className="w-full scroll-mt-28 bg-gray-50 py-12 md:py-16">
        <div className={CONTAINER}>
          <h2 className={H2}>{HOME.packagesHeading}</h2>
          <p className={`${BODY} mt-4 max-w-[75ch]`}>{HOME.packagesLead}</p>
          <div className="mt-8">
            <PackageTable caption="UMANUSI Design packages and prices in US dollars" />
          </div>
          <p className="mt-6">
            <Link href="/en/prices" className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700">
              {HOME.secondaryCta}
            </Link>
          </p>
        </div>
      </section>

      {/* 01 トレカ */}
      <section className="w-full bg-white py-12 md:py-20">
        <div className={`${CONTAINER} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-5">
            <p className="text-7xl font-bold leading-none tabular-nums text-gray-200 md:text-9xl" aria-hidden="true">
              01
            </p>
            <h2 className={`${H2} mt-4`}>{HOME.cardHeading}</h2>
            <p className={`${BODY} mt-4`}>{HOME.cardBody}</p>
            <PriceLine id="trading-card" />
            <p className="mt-6">
              <Link href="/en/items/trading-card" className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700">
                Trading Card Pack details
              </Link>
            </p>
          </div>
          <div className="lg:col-span-7">
            <div className="relative aspect-[1200/924] w-full overflow-hidden rounded-lg">
              <Image
                src="/portfolio-firmarpoint-card.webp"
                alt="Trading cards of the racehorse Fermat Point"
                fill
                sizes="(max-width: 1024px) 100vw, 680px"
                className="object-cover"
              />
            </div>
            {card.sample && (
              <div className="mt-6 md:ml-auto md:w-4/5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">{card.sample.heading}</p>
                <RecordTable rows={card.sample.rows} caption="The record set on a trading card we made" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 02 アクスタ */}
      <section className="w-full bg-gray-50 py-12 md:py-20">
        <div className={`${CONTAINER} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-7">
            <div className="relative aspect-[1200/924] w-full overflow-hidden rounded-lg">
              <Image
                src="/portfolio-firmarpoint-stand.webp"
                alt={getPackage("acrylic-stand")?.imageAlt ?? ""}
                fill
                sizes="(max-width: 1024px) 100vw, 680px"
                className="object-cover"
              />
              {stand.sample?.saddleNumber && (
                <SaddleNumber number={stand.sample.saddleNumber} className="absolute left-4 top-4 h-16 w-16 text-4xl" />
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="flex items-start justify-between gap-6">
              <p className="text-7xl font-bold leading-none tabular-nums text-gray-300 md:text-9xl" aria-hidden="true">
                02
              </p>
              <VerticalKana text={stand.sample?.katakana ?? ""} className="text-2xl text-gray-900 md:text-3xl" />
            </div>
            <h2 className={`${H2} mt-4`}>{HOME.standHeading}</h2>
            <p className={`${BODY} mt-4`}>{HOME.standBody}</p>
            <PriceLine id="acrylic-stand" />
            <p className="mt-6 flex flex-col gap-2">
              <Link href="/en/items/acrylic-stand" className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700">
                Acrylic Stand Set details
              </Link>
              <Link href="/en/items/otaku-set" className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700">
                {`Stands + cards + stickers: OTAKU SET, ${price("otaku-set")}`}
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 04 タペストリー */}
      <section className="w-full overflow-hidden bg-neutral-900 py-12 md:py-20">
        <div className={`${CONTAINER} grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-7">
            <p className="text-7xl font-bold leading-none tabular-nums text-neutral-700 md:text-9xl" aria-hidden="true">
              04
            </p>
            <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">{HOME.tapestryHeading}</h2>
            <p className="mt-4 text-base leading-7 text-gray-200">{HOME.tapestryBody}</p>
            <PriceLine id="tapestry" dark />
            <p className="mt-6">
              <Link href="/en/items/tapestry" className="font-bold text-red-400 underline underline-offset-4 hover:text-red-300">
                Winner&apos;s Tapestry details
              </Link>
            </p>
          </div>
          <figure className="mx-auto w-full max-w-[300px] lg:col-span-5">
            <TapestrySway>
              <Image
                src="/en/tapestry-design.webp"
                alt="Design concept for a tall fabric tapestry: a galloping racehorse with its name in large katakana and a racing-record table"
                width={1120}
                height={2240}
                sizes="300px"
                className="h-auto w-full"
              />
            </TapestrySway>
            <figcaption className="mt-4 text-center text-xs uppercase tracking-wider text-gray-400">
              {HOME.tapestryCaption} · {tapestry.sample?.note}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Digital */}
      <section className="w-full bg-white py-12 md:py-16">
        <div className={`${CONTAINER} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
          <h2 className={`${H2} lg:col-span-5`}>{HOME.digitalHeading}</h2>
          <div className="lg:col-span-7">
            <p className={BODY}>{HOME.digitalBody}</p>
            <ul className="mt-6 border-t-2 border-gray-900">
              <li className="flex items-baseline justify-between gap-4 border-b border-gray-300 py-4">
                <Link href="/en/logo" className="font-bold text-gray-900 underline underline-offset-4 hover:text-red-600">
                  {HOME.digitalLogoLink}
                </Link>
                <span className="text-xl font-bold tabular-nums text-gray-900">{price("logo")}</span>
              </li>
              <li className="flex items-baseline justify-between gap-4 border-b border-gray-300 py-4">
                <Link
                  href="/en/order?package=social-graphics"
                  className="font-bold text-gray-900 underline underline-offset-4 hover:text-red-600"
                >
                  {HOME.digitalSocialLink}
                </Link>
                <span className="text-sm text-gray-500">Quoted by email</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="w-full scroll-mt-28 bg-gray-50 py-12 md:py-16">
        <div className={`${CONTAINER} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
          <h2 className={`${H2} lg:col-span-4`}>{HOME.howHeading}</h2>
          <ol className="lg:col-span-8">
            {HOME.howSteps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-gray-300 py-6 first:border-t-2 first:border-gray-900 md:grid-cols-[6rem_1fr]">
                <span className="text-4xl font-bold leading-none tabular-nums text-red-600 md:text-6xl" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                  <p className={`${BODY} mt-2`}>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Syndicates */}
      <section id="syndicates" className="w-full scroll-mt-28 bg-white py-12 md:py-16">
        <div className={CONTAINER}>
          <h2 className={H2}>{HOME.syndicateHeading}</h2>
          <p className={`${BODY} mt-4`}>{HOME.syndicateBody}</p>
          <div className="mt-8 grid grid-cols-1 gap-x-12 md:grid-cols-2">
            {HOME.syndicatePoints.map((point) => (
              <div key={point.title} className="border-t-2 border-gray-900 py-6">
                <h3 className="text-xl font-bold text-gray-900">{point.title}</h3>
                <p className={`${BODY} mt-2`}>{point.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <OrderCta location="en_syndicate" packageId="syndicate" variant="outline" label={HOME.syndicateCta} />
          </div>
        </div>
      </section>

      {/* 差別化 */}
      <section className="w-full bg-gray-50 py-12 md:py-16">
        <div className="mx-auto max-w-[800px] px-4">
          <h2 className={H2}>{HOME.whyHeading}</h2>
          <p className={`${BODY} mt-4 md:text-lg md:leading-8`}>{HOME.whyBody}</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="w-full scroll-mt-28 bg-white py-12 md:py-16">
        <div className="mx-auto max-w-[800px] px-4">
          <h2 className={`${H2} mb-8`}>{HOME.faqHeading}</h2>
          <EnFaqList faqs={HOME_FAQ} />
          <p className="mt-8 text-sm text-gray-600">
            Full conditions are on the{" "}
            <Link href="/en/terms" className="font-bold text-red-600 underline underline-offset-4">
              terms of sale
            </Link>{" "}
            page.
          </p>
        </div>
      </section>
    </main>
  );
}
