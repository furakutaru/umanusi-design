import React from "react";
import Link from "next/link";
import type { Testimonial } from "../data/testimonials";

type TestimonialCardProps = Omit<Testimonial, "id">;

export function TestimonialCard({
  customer,
  testimonial,
  workId,
  itemLabel,
}: TestimonialCardProps) {
  return (
    <article className="w-[300px] min-w-0 max-w-full h-full flex flex-col">
      <div className="flex flex-col bg-white rounded-xl border-2 border border-solid shadow-[0px_1px_2px_rgba(0,0,0,0.05)] h-full flex-1 pb-6 w-full min-w-0">
        <div className="flex flex-col px-7 pt-8 pb-6 max-md:px-5 flex-1 w-full min-w-0">
          <h3 className="text-xl font-bold leading-snug text-gray-900 break-words w-full min-w-0">
            {customer}
          </h3>
          <blockquote className="mt-4 text-base leading-6 text-gray-700 break-words w-full min-w-0">
            {testimonial}
          </blockquote>
          {workId && (
            <Link
              href={`/works/${workId}`}
              className="mt-auto pt-4 text-sm font-semibold text-red-600 underline underline-offset-4"
            >
              {itemLabel}の制作事例を見る
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
