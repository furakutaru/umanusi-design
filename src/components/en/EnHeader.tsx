'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { sendEvent } from '@/lib/analytics';
import { ORDER_PATH } from '@/data/en/catalog';

// 日本語版 Header と同じ見た目（クラス）で、メニューだけ英語セクション用にしたもの。
const MENU = [
  { label: 'Trading cards', href: '/en/items/trading-card' },
  { label: 'Acrylic stand', href: '/en/items/acrylic-stand' },
  { label: 'OTAKU SET', href: '/en/items/otaku-set' },
  { label: 'Tapestry', href: '/en/items/tapestry' },
  { label: 'Logo', href: '/en/logo' },
  { label: 'Prices', href: '/en/prices' },
];

const CTA_LABEL = 'Start your order';

export const EnHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCtaClick = () => {
    sendEvent('contact_form_click', { location: 'en_header' });
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-40 px-4 md:px-8 h-20 flex items-center justify-between shadow-lg bg-black/70 backdrop-blur-md">
        <Link href="/en" className="flex-shrink-0">
          <Image
            src="/logo_long.png"
            alt="UMANUSI Design"
            width={240}
            height={48}
            className="h-8 md:h-10 w-auto object-contain"
            priority
          />
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-white font-bold text-sm hover:text-red-400 transition-colors py-2"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={ORDER_PATH}
            onClick={handleCtaClick}
            className="ml-4 px-6 py-2 bg-red-600 text-white font-bold text-sm rounded-full hover:bg-red-700 transition-all hover:scale-105 shadow-md active:scale-95"
          >
            {CTA_LABEL}
          </Link>
        </div>

        <button
          className="lg:hidden flex flex-col items-center justify-center gap-1.5 w-10 h-10"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <div className="w-6 h-0.5 bg-white rounded" />
          <div className="w-6 h-0.5 bg-white rounded" />
          <div className="w-6 h-0.5 bg-white rounded" />
        </button>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <div
            className="fixed top-0 right-0 w-[300px] max-w-[85vw] h-screen bg-white shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 text-gray-600 text-2xl font-bold"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
            <ul className="flex flex-col gap-4 mt-20 px-8 w-full">
              {MENU.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block w-full text-lg font-bold text-gray-800 hover:text-red-600 transition-colors"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="mt-6">
                <Link
                  href={ORDER_PATH}
                  onClick={() => {
                    handleCtaClick();
                    setMobileOpen(false);
                  }}
                  className="w-full text-lg font-bold text-white bg-red-600 rounded-full py-3 hover:bg-red-700 transition-colors shadow block text-center"
                >
                  {CTA_LABEL}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default EnHeader;
