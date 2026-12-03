import React from "react";
import Link from "next/link";
import { HOME } from "@/data/en/copy";
import { OrderCta } from "./OrderCta";

const LINKS = [
  { label: "Prices", href: "/en/prices" },
  { label: "Contact", href: "/en/contact" },
  { label: "Terms of sale", href: "/en/terms" },
  { label: "Privacy", href: "/en/privacy" },
  { label: "Logo design", href: "/en/logo" },
];

// 日本語版 Footer と同じ赤帯＋コピーライト帯の構成。
export const EnFooter = () => {
  return (
    <footer className="w-full bg-red-700">
      <section className="w-full bg-red-700 py-12 md:py-16">
        <div className="max-w-[800px] mx-auto px-4 flex flex-col items-center gap-8 md:gap-10">
          <p className="text-3xl md:text-4xl font-bold text-white text-center">{HOME.footerHeading}</p>
          <p className="text-lg md:text-xl font-semibold text-white text-center">{HOME.footerSub}</p>
          <OrderCta location="en_footer" variant="footer" />
          <ul className="flex flex-row flex-wrap gap-6 justify-center items-center mt-2">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white text-sm underline hover:text-gray-200 transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              {/* 別のルートレイアウトへ移るので通常のリンクにする */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" lang="ja" className="text-white text-sm underline hover:text-gray-200 transition-colors">
                日本語サイト
              </a>
            </li>
          </ul>
        </div>
      </section>
      <section className="w-full bg-gray-900 py-3.5">
        <div className="max-w-[800px] mx-auto px-4 flex flex-col items-center gap-1">
          <p className="text-sm text-center text-gray-400">{HOME.footerLine}</p>
          <p className="text-sm text-center text-gray-400">© 2024 UMANUSI Design. All rights reserved.</p>
        </div>
      </section>
    </footer>
  );
};

export default EnFooter;
