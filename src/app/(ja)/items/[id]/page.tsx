import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ITEMS, ITEM_CATEGORY_LABELS } from "@/data/items";
import { FIRST_WIN_ITEM_IDS, FIRST_WIN_PATH } from "@/data/firstWin";
import { TESTIMONIALS } from "@/data/testimonials";
import { WORKS } from "@/data/works";
import { WorkCard } from "@/components/WorkCard";
import { HoloFlipCard } from "@/components/HoloFlipCard";
import { ItemImageGallery } from "@/components/ItemImageGallery";
import { ExternalLinkIcon } from "@/components/ExternalLinkIcon";
import { ConsultCTA } from "@/components/ConsultCTA";
import { FAQItem } from "@/components/FAQItem";
import { StickyConsultBar } from "@/components/StickyConsultBar";
import { JsonLd } from "@/components/en/JsonLd";
import { PAYMENT_REASSURANCE } from "@/data/contact";
import { graph } from "@/lib/enJsonLd";
import { itemConsultHref, itemConsultLabel, itemOverview } from "@/lib/itemFacts";
import { breadcrumbJsonLd, itemJsonLd, jaOrganizationJsonLd } from "@/lib/jaJsonLd";
import { jaMetadata } from "@/lib/jaMetadata";
import { renderInlineMarkup } from "@/lib/textMarkup";

interface ItemDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return ITEMS.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: ItemDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = ITEMS.find((i) => i.id === id);
  if (!item) return {};
  return jaMetadata({
    title: item.name,
    description: itemOverview(item),
    path: `/items/${item.id}`,
    image: item.image,
  });
}

const CATEGORY_COLORS: Record<string, string> = {
  memorial: "bg-red-100 text-red-700",
  wear: "bg-blue-100 text-blue-700",
  business: "bg-amber-100 text-amber-700",
  other: "bg-gray-100 text-gray-700",
};

export default async function ItemDetailPage({ params }: ItemDetailPageProps) {
  const { id } = await params;
  const item = ITEMS.find((i) => i.id === id);
  if (!item) notFound();

  const categoryColor = CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other;
  const galleryImages = item.images ?? (item.image ? [item.image] : []);
  const relatedWorks = (item.relatedWorkIds ?? [])
    .map((workId) => WORKS.find((w) => w.id === workId))
    .filter((w): w is (typeof WORKS)[number] => Boolean(w));
  const voices = TESTIMONIALS.filter((t) => t.itemId === item.id);
  const crossSellItem = item.crossSellItemId
    ? ITEMS.find((i) => i.id === item.crossSellItemId)
    : undefined;

  return (
    <main className="w-full pt-20 pb-24 lg:pb-0 bg-white">
      <JsonLd
        data={graph(
          jaOrganizationJsonLd(),
          itemJsonLd(item),
          breadcrumbJsonLd(["対応アイテム一覧", "/items"], [item.name, `/items/${item.id}`])
        )}
      />
      <section className="w-full py-12 md:py-16">
        <div className="max-w-[900px] mx-auto px-4">
          <Link href="/items" className="inline-block text-sm text-gray-500 hover:text-red-600 mb-6">
            ← 対応アイテム一覧に戻る
          </Link>

          <ItemImageGallery
            images={galleryImages}
            alt={item.name}
            placeholderText={item.name}
            placeholderColorClass={categoryColor}
          />

          <p className="text-xs text-gray-500 mb-2">{ITEM_CATEGORY_LABELS[item.category]}</p>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">{item.name}</h1>
          <p className="text-base font-semibold text-gray-900 leading-7 mb-4 pl-4 border-l-4 border-red-600">
            {item.summary}
          </p>
          <p className="text-base text-gray-700 leading-7 mb-6 whitespace-pre-line">
            {renderInlineMarkup(item.description)}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {item.tags.map((tag) => (
              <Link
                key={tag}
                href={`/items#${item.category}`}
                className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {item.holoSample && (
            <section className="mb-10 rounded-lg bg-gray-50 px-4 py-8 sm:px-8">
              <h2 className="text-xl font-bold text-gray-900 text-center">ホログラムの輝きを見てみる</h2>
              <p className="mt-2 mb-8 text-center text-sm text-gray-600">
                カードに触れると傾き、光の色が変わります。画面上のイメージです。
              </p>
              <HoloFlipCard
                front={{ src: item.holoSample.front, alt: `${item.holoSample.alt}（表面）` }}
                back={{ src: item.holoSample.back, alt: `${item.holoSample.alt}（裏面）` }}
                width={item.holoSample.width}
                height={item.holoSample.height}
              />
            </section>
          )}

          {item.price && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
              <p className="text-xs text-gray-500 mb-1">参考価格</p>
              <p className="font-bold text-red-600">
                <span className="text-sm">¥</span>
                <span className="text-xl">{item.price}</span>
              </p>
              {item.priceNote && (
                <p className="mt-1 text-xs text-gray-500">{item.priceNote}</p>
              )}
            </div>
          )}

          {(item.leadTime || item.printPriceExample || item.specNote || item.useCases) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {item.leadTime && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">納期目安</p>
                  <p className="text-sm text-gray-800 whitespace-pre-line">{item.leadTime}</p>
                </div>
              )}
              {item.printPriceExample && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">{item.printPriceLabel ?? "参考印刷代"}</p>
                  <p className="text-sm text-gray-800 whitespace-pre-line">{item.printPriceExample}</p>
                </div>
              )}
              {item.specNote && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">仕様</p>
                  <p className="text-sm text-gray-800 whitespace-pre-line">{item.specNote}</p>
                </div>
              )}
              {item.useCases && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 sm:col-span-2">
                  <p className="text-xs text-gray-500 mb-1">活用例</p>
                  <p className="text-sm text-gray-800 whitespace-pre-line">{item.useCases}</p>
                </div>
              )}
            </div>
          )}

          {item.addOn && (
            <section className="flex flex-col sm:flex-row border border-gray-200 rounded-lg overflow-hidden mb-6">
              {item.addOn.image && (
                <div className="relative aspect-[8/9] sm:aspect-auto sm:w-[30%] sm:flex-none">
                  <Image
                    src={item.addOn.image.src}
                    alt={item.addOn.image.alt}
                    fill
                    sizes="(max-width: 639px) 94vw, 270px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 p-6">
                <h2 className="text-xl font-bold text-gray-900">{item.addOn.title}</h2>
                <p className="mt-2 text-base font-semibold text-gray-900 leading-7">{item.addOn.lead}</p>
                <p className="mt-1 text-sm text-gray-700 leading-6">{item.addOn.description}</p>
                <dl className="mt-4 border-t border-gray-200">
                  {item.addOn.choices.map((choice) => (
                    <div
                      key={choice.name}
                      className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-gray-200 py-3"
                    >
                      <dt className="text-sm text-gray-900">{choice.name}</dt>
                      <dd className="text-sm font-bold text-red-600">{choice.price}</dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-4 space-y-1 text-xs text-gray-600 leading-5">
                  {item.addOn.notes.map((note) => (
                    <li key={note}>※{note}</li>
                  ))}
                  {item.addOn.image && <li>※画像はイメージです</li>}
                </ul>
              </div>
            </section>
          )}

          {crossSellItem && (
            <Link
              href={`/items/${crossSellItem.id}`}
              className="block bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 hover:bg-amber-100 transition-colors"
            >
              <p className="text-sm text-gray-700">
                こちらもご検討ください：
                <span className="ml-1 font-bold text-red-600 underline underline-offset-4">
                  {item.crossSellLabel ?? crossSellItem.name}
                </span>
              </p>
            </Link>
          )}

          {FIRST_WIN_ITEM_IDS.includes(item.id) && (
            <p className="mb-10 text-sm text-gray-700">
              初勝利の記念に何を作るか迷っている方は
              <Link href={FIRST_WIN_PATH} className="ml-1 text-red-600 underline underline-offset-4">
                選び方と費用の実例
              </Link>
              もご覧ください。
            </p>
          )}

          {item.externalUrl && (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700 mb-10"
            >
              <span className="underline underline-offset-4">関連記事を読む</span>
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </a>
          )}

          {item.flowSteps && item.flowSteps.length > 0 && (
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-5">ご利用の流れ</h2>
              <ol className="flex flex-col gap-4">
                {item.flowSteps.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-4 bg-gray-50 border border-gray-200 rounded-lg p-4"
                  >
                    <span className="flex-none flex items-center justify-center w-7 h-7 rounded-full bg-red-600 text-white text-sm font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{step.title}</p>
                      <p className="mt-1 text-sm text-gray-700 leading-6 whitespace-pre-line">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {item.itemFaq && item.itemFaq.length > 0 && (
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-5">よくある質問</h2>
              <div className="flex flex-col gap-4">
                {item.itemFaq.map((faq) => (
                  <FAQItem key={faq.question} question={faq.question} answer={faq.answer} />
                ))}
              </div>
            </div>
          )}

          {voices.length > 0 && (
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-5">お客様の声</h2>
              <div className="flex flex-col gap-5">
                {voices.map((voice) => (
                  <blockquote key={voice.id} className="border-l-4 border-red-600 pl-4">
                    <p className="text-base font-semibold leading-7 text-gray-900">「{voice.testimonial}」</p>
                    <footer className="mt-1 text-xs text-gray-600">
                      {voice.customer}
                      <Link
                        href={`/works/${voice.workId}`}
                        className="ml-3 inline-block text-red-600 underline underline-offset-4"
                      >
                        制作事例を見る
                      </Link>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-2 mb-14">
            <ConsultCTA
              location="item_detail"
              href={itemConsultHref(item)}
              label={itemConsultLabel(item)}
              item={item.id}
              showHelperText={!item.ctaHref}
              undecidedLabel="仕様は未定でOK"
            />
            {item.ctaHref && (
              <p className="text-center text-sm text-gray-500">
                UmanusiRewardへの登録がまだの方は、登録後にお申し込みください。
                <br />
                {PAYMENT_REASSURANCE}
              </p>
            )}
          </div>

          {relatedWorks.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">
                {item.name}の制作事例
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedWorks.map((work) => (
                  <WorkCard key={work.id} work={work} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      <StickyConsultBar href={itemConsultHref(item)} label={itemConsultLabel(item)} item={item.id} />
    </main>
  );
}
