import React from "react";
import type { RecordRow } from "@/data/en/items";
import type { EnFaq } from "@/data/en/faq";

// 縦書きのカタカナ馬名。日本感は装飾ではなく組版で出す。
export const VerticalKana = ({ text, className = "" }: { text: string; className?: string }) => (
  <span
    lang="ja"
    aria-hidden="true"
    className={`select-none font-bold leading-none ${className}`}
    style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
  >
    {text}
  </span>
);

// 判子のような小さな印。
export const Hanko = ({ text = "馬主", className = "" }: { text?: string; className?: string }) => (
  <span
    lang="ja"
    aria-hidden="true"
    className={`inline-flex h-12 w-12 items-center justify-center rounded-md border-2 border-red-600 text-base font-bold leading-none text-red-600 ${className}`}
    style={{ writingMode: "vertical-rl", textOrientation: "upright", transform: "rotate(-4deg)" }}
  >
    {text}
  </span>
);

// ゼッケン（馬番）風の番号札。
export const SaddleNumber = ({ number, className = "" }: { number: number | string; className?: string }) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center bg-white font-bold tabular-nums leading-none text-gray-900 border-2 border-gray-900 ${className}`}
  >
    {number}
  </span>
);

// 戦績表のような 2 列の記録表。
export const RecordTable = ({ rows, caption }: { rows: RecordRow[]; caption: string }) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse border-t-2 border-gray-900">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-gray-300">
            <th
              scope="row"
              className="w-2/5 py-2.5 pr-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500"
            >
              {row.label}
            </th>
            <td className="py-2.5 text-base font-bold tabular-nums text-gray-900">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// FAQ 一覧。既存 FAQItem と同じカードの見た目で、質問は h3。
export const EnFaqList = ({ faqs }: { faqs: EnFaq[] }) => (
  <div className="flex flex-col gap-4">
    {faqs.map((faq) => (
      <article
        key={faq.question}
        className="flex flex-col gap-1.5 items-start self-stretch px-11 py-6 bg-white rounded-lg border-2 border border-solid shadow-sm max-md:px-8 max-md:py-5 max-sm:gap-2 max-sm:px-5 max-sm:py-4"
      >
        <h3 className="text-2xl font-semibold leading-8 text-gray-900 max-md:text-xl max-md:leading-7 max-sm:text-lg max-sm:leading-7">
          {faq.question}
        </h3>
        <p className="text-base leading-7 text-gray-700 max-md:leading-6 max-sm:text-sm max-sm:leading-6">{faq.answer}</p>
      </article>
    ))}
  </div>
);
