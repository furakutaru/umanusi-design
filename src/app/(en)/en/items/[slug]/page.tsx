import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { enMetadata } from "@/lib/enMetadata";
import { faqJsonLd, graph, organizationJsonLd, productJsonLd } from "@/lib/enJsonLd";
import { EN_ITEMS, ITEM_SLUGS, type ItemSlug } from "@/data/en/items";
import {
  DIGITAL_CARD_DEMO_URL,
  LEAD_TIME_SENTENCE,
  PACKAGES,
  PRICE_BASIS,
  REGION_SENTENCE,
  TAPESTRY_SIZE_LABEL,
  formatPackagePrice,
  getPackage,
} from "@/data/en/catalog";
import { JsonLd } from "@/components/en/JsonLd";
import { OrderCta } from "@/components/en/OrderCta";
import { PackagePriceTable } from "@/components/en/PriceTable";
import { HoloTiltCard } from "@/components/en/HoloTiltCard";
import { TapestrySway } from "@/components/en/TapestrySway";
import { BeforeAfterSlider, type BeforeAfterPair } from "@/components/en/BeforeAfterSlider";
import { EnFaqList, RecordTable, SaddleNumber, VerticalKana } from "@/components/en/Motifs";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Before（元の写真）→ After（デザイン済み）の画像ペア。
// 画像を public/en/ に置いてここに登録すると、そのアイテムのページにスライダーが表示される。
const BEFORE_AFTER: Partial<Record<ItemSlug, BeforeAfterPair>> = {
  "acrylic-stand": {
    before: "/en/stand-before.webp",
    after: "/en/stand-after.webp",
    beforeAlt:
      "The original photograph: the racehorse Fermat Point with its jockey and handler in the winner's circle at Kanazawa racecourse",
    afterAlt:
      "The finished acrylic stand: the horse, jockey and handler cut out of that photograph, on a base reading 1st, Fermat Point",
    aspectRatio: 1426 / 1297,
    afterLabel: "The finished stand",
    caption: "The photograph we were sent, and the acrylic stand made from it. Drag to compare.",
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return ITEM_SLUGS.map((slug) => ({ slug }));
}

function isItemSlug(slug: string): slug is ItemSlug {
  return (ITEM_SLUGS as string[]).includes(slug);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isItemSlug(slug)) return {};
  const item = EN_ITEMS[slug];
  const pkg = getPackage(slug);
  return enMetadata({
    title: item.metaTitle,
    description: pkg ? `${item.metaDescription} ${pkg.name}: ${formatPackagePrice(pkg)} USD.` : item.metaDescription,
    path: `/en/items/${slug}`,
  });
}

const ItemVisual = ({ slug }: { slug: ItemSlug }) => {
  const item = EN_ITEMS[slug];
  const pkg = getPackage(slug);
  const alt = pkg?.imageAlt ?? "";

  if (slug === "trading-card") {
    return (
      <div>
        <div className="flex items-stretch justify-center gap-4 rounded-lg bg-neutral-900 p-6 md:px-24 md:py-12 lg:px-36">
          <HoloTiltCard
            src="/portfolio-age-runner-card.webp"
            alt={alt}
            sourceWidth={1200}
            sourceHeight={924}
            crop={{ x: 226, y: 152, width: 786, height: 568 }}
            priority
            className="min-w-0 flex-1"
          />
          <VerticalKana text={item.sample?.katakana ?? ""} className="text-2xl text-white/90 md:text-4xl" />
        </div>
        <p className="mt-3 text-xs text-gray-500">
          A card we designed and printed. On a computer, move your pointer over the card to tilt it.
        </p>
      </div>
    );
  }

  if (slug === "tapestry") {
    return (
      <div className="rounded-lg bg-neutral-900 p-6 md:p-10">
        <figure className="mx-auto w-full max-w-[340px]">
          <TapestrySway>
            <Image
              src="/en/tapestry-b2.webp"
              alt={alt}
              width={1312}
              height={1856}
              sizes="340px"
              priority
              className="h-auto w-full"
            />
          </TapestrySway>
          <figcaption className="mt-4 text-center text-xs uppercase tracking-wider text-gray-400">
            {`Design concept · ${TAPESTRY_SIZE_LABEL}`}
          </figcaption>
        </figure>
      </div>
    );
  }

  return (
    <div className="relative aspect-[1200/924] w-full overflow-hidden rounded-lg bg-gray-100">
      <Image
        src={pkg?.image ?? ""}
        alt={alt}
        fill
        priority
        sizes="(max-width: 900px) 100vw, 900px"
        className="object-cover"
      />
      {item.sample?.saddleNumber && (
        <SaddleNumber number={item.sample.saddleNumber} className="absolute left-4 top-4 h-16 w-16 text-4xl" />
      )}
    </div>
  );
};

export default async function EnItemPage({ params }: PageProps) {
  const { slug } = await params;
  if (!isItemSlug(slug)) notFound();
  const item = EN_ITEMS[slug];
  const pkg = getPackage(slug);
  if (!pkg) notFound();

  const others = PACKAGES.filter((other) => other.id !== pkg.id);

  return (
    <main className="w-full bg-white pt-20">
      <JsonLd data={graph(organizationJsonLd(), productJsonLd(pkg, item.answer), faqJsonLd(item.faq))} />
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[900px] px-4">
          <Link href="/en#packages" className="mb-6 inline-block text-sm text-gray-500 hover:text-red-600">
            ← All packages
          </Link>

          <div className="flex items-start gap-4">
            <SaddleNumber number={pkg.number} className="h-14 w-14 flex-none text-3xl" />
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-red-600">{pkg.name}</p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900 md:text-4xl md:leading-tight">{item.h1}</h1>
            </div>
          </div>
          <p className="mt-6 text-lg leading-8 text-gray-800">{item.answer}</p>

          <div className="mt-8">
            <ItemVisual slug={slug} />
          </div>

          {/* 価格と注文導線 */}
          <div className="mt-10 border-y-2 border-gray-900 py-8">
            <p className="text-xl font-bold text-gray-900 md:text-2xl">{item.tagline}</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-6xl font-bold tabular-nums tracking-tight text-gray-900 md:text-7xl">
                {formatPackagePrice(pkg)}
              </span>
              <span className="text-sm text-gray-500">USD · {pkg.name}</span>
            </p>
            <p className="mt-4 text-sm leading-6 text-gray-600">{PRICE_BASIS}</p>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              {`Available in ${REGION_SENTENCE}. ${LEAD_TIME_SENTENCE}`}
            </p>
            <div className="mt-6">
              <OrderCta location={`en_item_${slug}`} packageId={pkg.id} />
            </div>
          </div>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">{`How much does the ${pkg.name} cost, and what is included?`}</h2>
          <div className="mt-5">
            <PackagePriceTable pkg={pkg} />
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {pkg.includes.map((line) => (
              <li key={line} className="border-b border-gray-200 py-2.5 text-sm text-gray-800">
                {line}
              </li>
            ))}
          </ul>

          {item.body.map((paragraph) => (
            <p key={paragraph} className="mt-6 text-base leading-7 text-gray-700">
              {paragraph}
            </p>
          ))}

          {slug === "acrylic-stand" && (
            <figure className="mt-8">
              <Image
                src="/en/diorama-type.webp"
                alt="A diorama type acrylic stand: the owner, handler, jockey and horse cut out of one photograph, standing in front of a results board plate, with a record plate in front reading the horse's name, pedigree, date and race"
                width={1307}
                height={980}
                sizes="(max-width: 900px) 100vw, 900px"
                className="h-auto w-full rounded-lg bg-white"
              />
              <figcaption className="mt-3 text-sm leading-6 text-gray-600">
                Diorama type: the main figure, a results board plate and a record plate with the horse&apos;s name, pedigree, date and race.
              </figcaption>
            </figure>
          )}

          {slug === "trading-card" && (
            <p className="mt-4">
              <a
                href={DIGITAL_CARD_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-red-600 underline underline-offset-4 hover:text-red-700"
              >
                Try the hologram and the reveal experience in the digital card demo
              </a>
              <span className="ml-2 text-sm text-gray-500">(opens the UMANUSI CARD site)</span>
            </p>
          )}

          <BeforeAfterSlider pair={BEFORE_AFTER[slug]} className="mt-10" />

          {item.sample && (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{item.sample.heading}</h2>
                <p className="mt-2 text-sm text-gray-600">{item.sample.note}</p>
                <div className="mt-5">
                  <RecordTable rows={item.sample.rows} caption={item.sample.heading} />
                </div>
              </div>
              <VerticalKana text={item.sample.katakana} className="hidden text-5xl text-gray-900 sm:block" />
            </div>
          )}

          <h2 className="mt-12 text-2xl font-bold text-gray-900">{item.needHeading}</h2>
          <ul className="mt-5 border-t-2 border-gray-900">
            {item.need.map((line) => (
              <li key={line} className="border-b border-gray-300 py-3 text-base text-gray-800">
                {line}
              </li>
            ))}
          </ul>

          <h2 className="mb-5 mt-12 text-2xl font-bold text-gray-900">{`Questions about the ${pkg.name}`}</h2>
          <EnFaqList faqs={item.faq} />

          <div className="mt-12 flex flex-col items-center gap-3">
            <OrderCta location={`en_item_${slug}_bottom`} packageId={pkg.id} />
            <p className="text-center text-sm text-gray-500">
              No address or card details here. You pay on Stripe&apos;s secure checkout page.{" "}
              <Link href="/en/terms" className="underline underline-offset-4">
                Terms of sale
              </Link>
            </p>
          </div>

          <h2 className="mt-14 text-xl font-bold text-gray-900">Other packages</h2>
          <ul className="mt-4 border-t-2 border-gray-900">
            {others.map((other) => (
              <li key={other.id} className="flex items-baseline justify-between gap-4 border-b border-gray-300 py-3">
                <Link href={other.path} className="font-bold text-gray-900 underline underline-offset-4 hover:text-red-600">
                  {other.name}
                </Link>
                <span className="font-bold tabular-nums text-gray-900">{formatPackagePrice(other)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
