import React from "react";
import Link from "next/link";
import { CheerSetBanner, CheerSetSection } from "./CheerSetSection";
import { FeatureCard } from "./FeatureCard";
import {
  DESIGN_PRICE_CARDS,
  PRINT_PRICE_EXAMPLES,
  PRICING_NOTES,
  PRICING_STRUCTURE_NOTE,
  QUOTE_LABEL,
} from "../data/pricing";

interface PricingSectionProps {
  // /price ではページ見出し（h1）になる
  asPage?: boolean;
}

export const PricingSection = ({ asPage = false }: PricingSectionProps) => {
  const Heading = asPage ? "h1" : "h2";
  const SubHeading = asPage ? "h2" : "h3";

  return (
    <section id="price" className="w-full bg-white py-6 md:py-16">
      <div className="max-w-[1200px] mx-auto px-4">
        <header className="text-center mb-8 md:mb-12">
          <Heading className="text-3xl md:text-4xl font-bold text-black">料金</Heading>
          <p className="mt-4 text-lg md:text-xl font-semibold text-gray-800">
            デザインの複雑さや数量によって価格が変動します
          </p>
        </header>

        {/* 料金構成の図解 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 md:mb-14 max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-sm font-bold text-red-600 mb-1">1. デザイン制作費</p>
            <p className="text-sm text-gray-700">下記の参考価格が目安です</p>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
            <p className="text-sm font-bold text-gray-700 mb-1">2. 商品製造費・印刷費・送料</p>
            <p className="text-sm text-gray-700">実費。下の印刷代参考料金をご確認ください</p>
          </div>
        </div>
        <p className="text-sm text-center text-gray-600 max-w-2xl mx-auto mb-10 md:mb-14">
          {PRICING_STRUCTURE_NOTE}
        </p>

        <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch justify-items-center price-list">
          {DESIGN_PRICE_CARDS.map((card) => (
            <div key={card.title} className="flex flex-col w-full max-w-sm">
              <FeatureCard
                title={card.title}
                items={card.items}
                renderItem={(item, index, total) => (
                  <li
                    key={index}
                    className={`flex justify-between items-center w-full py-3 ${
                      index === total - 1 ? "border-b-0" : "border-b border-solid border-gray-300"
                    }`}
                  >
                    <div className="flex-1 text-base text-gray-900">{item.serviceName}</div>
                    <div className="font-bold text-right text-red-600">
                      {item.price ? (
                        <>
                          <span className="text-sm">¥</span>
                          <span className="text-lg">{item.price}</span>
                        </>
                      ) : (
                        <span className="text-sm">{QUOTE_LABEL}</span>
                      )}
                    </div>
                  </li>
                )}
              />
            </div>
          ))}
        </ul>

        <aside className="mt-8 md:mt-12 p-6 mx-auto bg-gray-50 rounded-lg max-w-4xl">
          <p className="text-sm text-center text-gray-700 space-y-2">
            {PRICING_NOTES.map((note) => (
              <React.Fragment key={note}>
                <span>※ {note}</span>
                <br />
              </React.Fragment>
            ))}
          </p>
        </aside>

        {asPage ? <CheerSetSection /> : <CheerSetBanner />}

        {/* 印刷代参考料金 */}
        <div className="mt-14 md:mt-20">
          <header className="text-center mb-8 md:mb-10">
            <SubHeading className="text-2xl md:text-3xl font-bold text-black">印刷代参考料金</SubHeading>
            <p className="mt-3 text-base text-gray-700">
              印刷物の種類や部数によって価格が変動します。下記は一例です
            </p>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 max-w-4xl mx-auto">
            {PRINT_PRICE_EXAMPLES.map((item) => (
              <div key={item.id} className="border-b border-solid border-gray-200 pb-4">
                <p className="text-base font-semibold text-gray-900">{item.productName}</p>
                <p className="mt-1 text-sm font-bold text-red-600">{item.example}</p>
              </div>
            ))}
          </div>
          {!asPage && (
            <p className="mt-8 text-center">
              <Link href="/price" className="text-sm font-semibold text-red-600 underline underline-offset-4">
                全アイテムの料金・納期の目安を見る
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
