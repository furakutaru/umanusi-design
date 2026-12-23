'use client';
import React from "react";
import Link from "next/link";
import { sendEvent } from "../lib/analytics";

interface StickyConsultBarProps {
  href: string;
  label: string;
  item: string;
}

// スマホの商品ページ用、画面下固定の相談ボタン。
// 左下はチャットのバブル（Tawk.to）が重なるため、左に余白を空けている。
export const StickyConsultBar = ({ href, label, item }: StickyConsultBarProps) => {
  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 py-3 pl-24 pr-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
      <Link
        href={href}
        onClick={() => {
          sendEvent("contact_form_click", { location: "item_sticky", item });
          sendEvent("cta_click", { location: "item_sticky", item });
        }}
        className="flex min-h-[48px] items-center justify-center rounded-full bg-red-600 px-4 py-2 text-center text-sm font-bold leading-5 text-white shadow-md"
      >
        {label}
      </Link>
    </div>
  );
};

export default StickyConsultBar;
