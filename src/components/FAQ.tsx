'use client';
import React from "react";
import Link from "next/link";
import { FAQItem } from "./FAQItem";
import { FadeIn } from "./FadeIn";
import { AnimatedUnderline } from "./AnimatedUnderline";
import { FAQ_DATA } from "../data/faq";

const TOP_FAQ = FAQ_DATA.filter((faq) => faq.showOnTop);

export const FAQ = () => {
  return (
    <section id="faq" className="w-full bg-white py-12 md:py-16">
      <div className="max-w-[800px] mx-auto px-4">
        <FadeIn as="header" className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black">よくある質問</h2>
          <p className="mt-4 text-lg md:text-xl font-semibold text-gray-800">
            安心してご依頼いただけるよう、明確なプロセスでお進めします
          </p>
        </FadeIn>
        <div className="flex flex-col gap-6">
          {TOP_FAQ.map((faq, index) => (
            <FadeIn key={index} delay={Math.min(index, 5) * 0.15}>
              <FAQItem
                question={faq.question}
                answer={
                  <>
                    {faq.paragraphs.map((paragraph, pIndex) => {
                      const isLast = pIndex === faq.paragraphs.length - 1;
                      return (
                        <React.Fragment key={pIndex}>
                          {isLast && faq.emphasizeLast ? (
                            <AnimatedUnderline>{paragraph}</AnimatedUnderline>
                          ) : (
                            <span>{paragraph}</span>
                          )}
                          {!isLast && <br />}
                        </React.Fragment>
                      );
                    })}
                  </>
                }
              />
            </FadeIn>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/faq"
            className="inline-block px-8 py-4 rounded-full bg-white text-red-600 text-lg font-bold shadow-md border border-red-600 border-solid transition-all duration-200 ease-out hover:bg-red-600 hover:text-white hover:scale-105 text-center"
          >
            よくある質問をすべて見る
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
