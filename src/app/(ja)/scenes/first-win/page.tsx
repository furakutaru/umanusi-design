import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ConsultCTA } from "@/components/ConsultCTA";
import { ExternalLinkIcon } from "@/components/ExternalLinkIcon";
import { LinePhotoNote } from "@/components/LinePhotoNote";
import { WorkCard } from "@/components/WorkCard";
import { JsonLd } from "@/components/en/JsonLd";
import { CONSULT_FORM_PATH } from "@/data/contact";
import {
  FIRST_WIN_CASE,
  FIRST_WIN_FAQ,
  FIRST_WIN_OTHER_WORK_IDS,
  FIRST_WIN_PATH,
  FIRST_WIN_PURPOSES,
} from "@/data/firstWin";
import { QUOTE_LABEL } from "@/data/pricing";
import { TESTIMONIALS } from "@/data/testimonials";
import { WORKS } from "@/data/works";
import { graph } from "@/lib/enJsonLd";
import { leadTimeText, priceText, shortItemName } from "@/lib/itemFacts";
import { breadcrumbJsonLd, jaFaqJsonLd, jaOrganizationJsonLd } from "@/lib/jaJsonLd";
import { jaMetadata } from "@/lib/jaMetadata";

const TITLE = "愛馬の初勝利記念、何を作る？";

export const metadata: Metadata = jaMetadata({
  title: `${TITLE}記念品の選び方と費用の実例`,
  description:
    "愛馬の初勝利に何を作るか迷っている馬主の方へ。「残す・配る・次のレースで使う」の目的別に、蹄鉄盾やトレーディングカード、横断幕などの選び方、費用と納期の目安、実際の制作例をご紹介します。",
  path: FIRST_WIN_PATH,
});

const CASE_PHOTOS = [
  { src: "/namura-lilac-shield-photo.webp", label: "蹄鉄盾" },
  { src: "/namura-lilac-banner-photo.webp", label: "横断幕" },
  { src: "/namura-lilac-towel-photo.webp", label: "フェイスタオル" },
];

const TELL_US = [
  { title: "誰に・何のために", note: "自分用か、関係者に配るのか" },
  { title: "いつまでに", note: "次の出走や記念日など、希望日があれば" },
  { title: "写真があるか", note: "スマートフォンの写真でも大丈夫です" },
];

export default function FirstWinPage() {
  const work = WORKS.find((w) => w.id === FIRST_WIN_CASE.workId)!;
  const voices = TESTIMONIALS.filter((t) => t.workId === work.id);
  const otherWorks = WORKS.filter((w) => FIRST_WIN_OTHER_WORK_IDS.includes(w.id));

  return (
    <main className="w-full pt-20 bg-white">
      <JsonLd
        data={graph(
          jaOrganizationJsonLd(),
          jaFaqJsonLd(FIRST_WIN_FAQ),
          breadcrumbJsonLd([TITLE, FIRST_WIN_PATH])
        )}
      />

      <section className="w-full py-10 md:py-16">
        <div className="max-w-[1000px] mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold leading-tight text-gray-900">
              愛馬の初勝利記念、
              <br />
              何を作る？
            </h1>
            <p className="mt-4 text-base leading-7 text-gray-700">
              迷ったら、モノより先に「誰のために作るか」を決めるのが近道です。目的別の選び方と、制作例をもとにした費用をご紹介します。
            </p>
            <ConsultCTA
              location="scene_first_win_top"
              href={CONSULT_FORM_PATH}
              label="初勝利の記念を相談する"
              className="mt-6 md:items-start"
            />
          </div>
          <div className="relative w-full aspect-[13/10] rounded-lg overflow-hidden">
            <Image
              src={work.image}
              alt="ナムラライラック号の初勝利記念に制作したロゴ・横断幕・フェイスタオル・蹄鉄盾"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 500px"
            />
          </div>
        </div>
      </section>

      <section className="w-full bg-gray-50 py-12 md:py-16">
        <div className="max-w-[1000px] mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">目的で選ぶ</h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIRST_WIN_PURPOSES.map((purpose) => (
              <div key={purpose.title} className="bg-white border border-gray-200 rounded-lg p-5">
                <h3 className="text-lg font-bold text-red-600">{purpose.title}</h3>
                <p className="mt-1 text-sm leading-6 text-gray-700">{purpose.description}</p>
                <ul className="mt-4 divide-y divide-gray-200 border-t border-gray-200">
                  {purpose.items.map((item) => (
                    <li key={item.id} className="py-3">
                      <Link
                        href={`/items/${item.id}`}
                        className="text-sm font-bold text-gray-900 underline underline-offset-4 hover:text-red-600"
                      >
                        {shortItemName(item)}
                      </Link>
                      <p className="mt-1 text-xs leading-5 text-gray-600">{priceText(item) ?? QUOTE_LABEL}</p>
                      <p className="text-xs leading-5 text-gray-600">
                        納期：{leadTimeText(item) ?? "ご相談時にご案内"}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-gray-600">
            金額はデザイン制作費（税込み）、納期ともに目安です。
            <Link href="/price" className="ml-1 text-red-600 underline underline-offset-4">
              全アイテムの料金を見る
            </Link>
          </p>
        </div>
      </section>

      <section className="w-full py-12 md:py-16">
        <div className="max-w-[1000px] mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">
            実例：ナムラライラック号の初勝利
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-base leading-7 text-gray-700">
            名古屋競馬での初勝利を記念したご依頼です。当初のご希望は蹄鉄盾でしたが、馬名ロゴを作り、同じモチーフで横断幕とタオルにも展開しました。
          </p>

          <div className="mt-8 grid grid-cols-3 gap-2 md:gap-4">
            {CASE_PHOTOS.map((photo) => (
              <figure key={photo.src}>
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <Image
                    src={photo.src}
                    alt={`ナムラライラック号の${photo.label}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 33vw, 320px"
                  />
                </div>
                <figcaption className="mt-1 text-center text-xs text-gray-600">{photo.label}</figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-8 max-w-2xl mx-auto">
            <h3 className="text-lg font-bold text-gray-900">この4点を作る場合の費用</h3>
            <table className="mt-3 w-full text-left text-sm text-gray-800">
              <thead>
                <tr className="border-b-2 border-red-600">
                  <th scope="col" className="py-2 pr-2">アイテム</th>
                  <th scope="col" className="py-2 pr-2 whitespace-nowrap">デザイン費</th>
                  <th scope="col" className="py-2">加工・印刷・製造費</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_WIN_CASE.costs.map((cost) => (
                  <tr key={cost.name} className="border-b border-gray-200 align-top">
                    <th scope="row" className="py-2 pr-2 font-normal">{cost.name}</th>
                    <td className="py-2 pr-2">{cost.design}</td>
                    <td className="py-2">{cost.production}</td>
                  </tr>
                ))}
                <tr className="border-b border-gray-200">
                  <th scope="row" className="py-2 pr-2 font-normal">セット割引</th>
                  <td className="py-2 pr-2" colSpan={2}>{FIRST_WIN_CASE.discount}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-2 pr-2 font-bold">デザイン費の合計</th>
                  <td className="py-2 pr-2 font-bold text-red-600" colSpan={2}>
                    {FIRST_WIN_CASE.designTotal}
                    <span className="ml-1 text-xs font-normal text-gray-600">＋加工賃と印刷・製造の実費</span>
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs leading-5 text-gray-600">
              ナムラライラック号の制作費をもとにした、現在の料金での目安です。金額は内容や数量によって変わります。蹄鉄盾だけ、横断幕だけのご依頼も承ります。
            </p>

            {voices.map((voice) => (
              <blockquote key={voice.id} className="mt-6 border-l-4 border-red-600 pl-4">
                <p className="text-base font-semibold leading-7 text-gray-900">「{voice.testimonial}」</p>
                <footer className="mt-1 text-xs text-gray-600">
                  {voice.customer}（{voice.itemLabel}）
                </footer>
              </blockquote>
            ))}

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-red-600">
              <Link href={`/works/${work.id}`} className="underline underline-offset-4">
                デザイン案と制作の経緯を見る
              </Link>
              <a
                href={work.noteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1"
              >
                <span className="underline underline-offset-4">noteで全記録を読む</span>
                <ExternalLinkIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-red-50 py-12 md:py-16">
        <div className="max-w-[800px] mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">相談のときに分かると早いこと</h2>
          <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
            {TELL_US.map((point) => (
              <li key={point.title} className="rounded-lg bg-white p-4 md:text-center">
                <p className="font-bold text-gray-900">{point.title}</p>
                <p className="mt-1 text-sm leading-6 text-gray-700">{point.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-center text-sm text-gray-700">
            どれも決まっていなくて大丈夫です。
          </p>
          <ConsultCTA
            location="scene_first_win_middle"
            href={CONSULT_FORM_PATH}
            label="初勝利の記念を相談する"
            className="mt-6"
          />
          <LinePhotoNote location="scene_first_win" className="mt-3 text-center text-sm text-gray-700" />
        </div>
      </section>

      <section className="w-full py-12 md:py-16">
        <div className="max-w-[800px] mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">初勝利の記念でよくある質問</h2>
          <dl className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
            {FIRST_WIN_FAQ.map((faq) => (
              <div key={faq.question} className="py-5">
                <dt className="font-bold leading-7 text-gray-900">{faq.question}</dt>
                {faq.paragraphs.map((paragraph) => (
                  <dd key={paragraph} className="mt-2 text-sm leading-7 text-gray-700">{paragraph}</dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="w-full bg-neutral-900 py-12 md:py-16">
        <div className="max-w-[1000px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-white text-center">そのほかの勝利記念の制作事例</h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherWorks.map((w) => (
              <WorkCard key={w.id} work={w} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <ConsultCTA
              location="scene_first_win_bottom"
              href={CONSULT_FORM_PATH}
              label="初勝利の記念を相談する"
              dark
            />
          </div>
        </div>
      </section>
    </main>
  );
}
