import type { Metadata } from "next";
import Link from "next/link";
import { ConsultCTA } from "@/components/ConsultCTA";
import { FAQItem } from "@/components/FAQItem";
import { JsonLd } from "@/components/en/JsonLd";
import { FAQ_DATA } from "@/data/faq";
import { graph } from "@/lib/enJsonLd";
import { breadcrumbJsonLd, jaFaqJsonLd, jaOrganizationJsonLd } from "@/lib/jaJsonLd";
import { jaMetadata } from "@/lib/jaMetadata";

export const metadata: Metadata = jaMetadata({
  title: "よくある質問",
  description:
    "馬主・厩舎向けオーダーメイドグッズ制作の、依頼方法、料金の決まり方、納期、支払い方法、修正、急ぎの対応などについてお答えします。",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <main className="w-full pt-20 bg-white">
      <JsonLd
        data={graph(jaOrganizationJsonLd(), jaFaqJsonLd(FAQ_DATA), breadcrumbJsonLd(["よくある質問", "/faq"]))}
      />
      <section className="w-full py-12 md:py-16">
        <div className="max-w-[800px] mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold text-black text-center">よくある質問</h1>
          <p className="mt-4 mb-10 text-center text-sm text-gray-600">
            アイテムごとの金額と納期は
            <Link href="/price" className="mx-1 text-red-600 underline underline-offset-4">
              料金ページ
            </Link>
            にまとめています。
          </p>
          <div className="flex flex-col gap-6">
            {FAQ_DATA.map((faq) => (
              <FAQItem
                key={faq.question}
                question={faq.question}
                answer={faq.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <ConsultCTA location="faq_page_bottom" />
          </div>
        </div>
      </section>
    </main>
  );
}
