import type { Metadata } from "next";
import Link from "next/link";
import { ConsultCTA } from "@/components/ConsultCTA";
import { PricingSection } from "@/components/PricingSection";
import { JsonLd } from "@/components/en/JsonLd";
import { ITEMS } from "@/data/items";
import { QUOTE_LABEL } from "@/data/pricing";
import { graph } from "@/lib/enJsonLd";
import { leadTimeText, priceText } from "@/lib/itemFacts";
import { breadcrumbJsonLd, itemJsonLd, jaOrganizationJsonLd } from "@/lib/jaJsonLd";
import { jaMetadata } from "@/lib/jaMetadata";

export const metadata: Metadata = jaMetadata({
  title: "料金・納期の目安",
  description:
    "蹄鉄盾、トレーディングカード、アクリルスタンド、横断幕、名刺、ロゴなど、馬主・厩舎向けオーダーメイドグッズのデザイン制作費・印刷代・納期の目安を一覧でご案内します。",
  path: "/price",
});

export default function PricePage() {
  return (
    <main className="w-full pt-20 bg-white">
      <JsonLd
        data={graph(
          jaOrganizationJsonLd(),
          ...ITEMS.filter((item) => item.price).map(itemJsonLd),
          breadcrumbJsonLd(["料金・納期の目安", "/price"])
        )}
      />
      <PricingSection asPage />

      <section className="w-full bg-gray-50 py-12 md:py-16">
        <div className="max-w-[1000px] mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-black text-center">全アイテムの料金・納期の目安</h2>
          <p className="mt-3 mb-8 text-center text-sm text-gray-600">
            金額はすべて税込みの目安です。確定金額はご相談のうえお見積りします。
          </p>
          <table className="block md:table w-full text-left text-sm text-gray-800">
            <thead className="hidden md:table-header-group">
              <tr className="border-b-2 border-red-600">
                <th scope="col" className="p-3 w-[26%]">アイテム</th>
                <th scope="col" className="p-3 w-[26%]">参考価格</th>
                <th scope="col" className="p-3 w-[28%]">印刷代などの目安</th>
                <th scope="col" className="p-3 w-[20%]">納期の目安</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {ITEMS.map((item) => {
                const rows = [
                  ["参考価格", priceText(item) ?? QUOTE_LABEL],
                  [
                    "印刷代などの目安",
                    item.printPriceExample && !item.printPriceExample.startsWith("ご相談時")
                      ? item.printPriceExample
                      : item.printPriceExample || item.priceNote?.includes("印刷代")
                        ? "ご相談時にご案内"
                        : "—", // 印刷を伴わない、または参考価格の内訳に含めて表示している商品
                  ],
                  ["納期の目安", leadTimeText(item) ?? "ご相談時にご案内"],
                ];
                return (
                  <tr key={item.id} className="block md:table-row border-b border-gray-200 bg-white py-3 md:py-0">
                    <th scope="row" className="block md:table-cell px-3 py-1 md:p-3 align-top font-bold">
                      <Link href={`/items/${item.id}`} className="text-red-600 underline underline-offset-4">
                        {item.name}
                      </Link>
                    </th>
                    {rows.map(([label, value]) => (
                      <td key={label} className="block md:table-cell px-3 py-1 md:p-3 align-top">
                        <span className="md:hidden mr-2 text-xs text-gray-500">{label}</span>
                        {value}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="mt-12 flex justify-center">
            <ConsultCTA location="price_page_bottom" />
          </div>
        </div>
      </section>
    </main>
  );
}
