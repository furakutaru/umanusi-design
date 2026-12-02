import React from "react";
import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";
import { TERMS_META, TERMS_SECTIONS } from "@/data/en/terms";
import {
  LEAD_TIME_WEEKS,
  REGIONS,
  REVISION_ROUNDS,
} from "@/data/en/catalog";

export const metadata = enMetadata({
  title: TERMS_META.title,
  description: TERMS_META.description,
  path: "/en/terms",
});

const SUMMARY = [
  { label: "Sales region", value: REGIONS.map((region) => region.name).join(", ") },
  { label: "Lead time", value: `${LEAD_TIME_WEEKS.min}–${LEAD_TIME_WEEKS.max} weeks` },
  { label: "Proof", value: "Digital proof; nothing is produced before your approval" },
  { label: "Revisions", value: `${REVISION_ROUNDS} rounds included` },
  { label: "Returns", value: "Not accepted for personalised items; defective items are remade" },
  { label: "Payment", value: "Card payment through Stripe Checkout" },
  { label: "Shipping address", value: "Taken by Stripe at payment; not stored on this site" },
  { label: "Sample use", value: "Only if you opt in" },
];

export default function EnTermsPage() {
  return (
    <main className="w-full bg-white pt-20">
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[900px] px-4">
          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">{TERMS_META.h1}</h1>
          <p className="mt-4 text-base leading-7 text-gray-700">{TERMS_META.lead}</p>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse border-t-2 border-gray-900">
              <caption className="sr-only">Summary of the terms of sale</caption>
              <tbody>
                {SUMMARY.map((row) => (
                  <tr key={row.label} className="border-b border-gray-300">
                    <th
                      scope="row"
                      className="w-1/3 py-3 pr-4 text-left align-top text-xs font-bold uppercase tracking-wider text-gray-500"
                    >
                      {row.label}
                    </th>
                    <td className="py-3 text-base font-semibold text-gray-900">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {TERMS_SECTIONS.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="mt-12 text-2xl font-bold text-gray-900">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-base leading-7 text-gray-700">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <p className="mt-12 text-base text-gray-700">
            Prices for every package and option are on the{" "}
            <Link href="/en/prices" className="font-bold text-red-600 underline underline-offset-4">
              prices page
            </Link>
            . How we handle your information is on the{" "}
            <Link href="/en/privacy" className="font-bold text-red-600 underline underline-offset-4">
              privacy page
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
