import React from "react";
import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";

export const metadata = enMetadata({
  title: "Privacy",
  description:
    "What UMANUSI Design collects when you order, where it is collected, and what it is used for. Card details go to Stripe and are never stored on this site.",
  path: "/en/privacy",
});

const COLLECTED = [
  {
    what: "Package choice, horse's name, email address",
    where: "The order form on this site",
    use: "Replying to you about your order",
  },
  {
    what: "Name, email address, country or region and message (plus horse name, deadline, reference link and preferred reply method if you add them)",
    where: "The contact form on this site",
    use: "Replying to you",
  },
  {
    what: "Card details",
    where: "Stripe's checkout page — never this site",
    use: "Payment, handled by Stripe",
  },
  {
    what: "Shipping address and phone number",
    where: "Stripe's checkout page",
    use: "Sending your order; contacting you if the address has a problem",
  },
  {
    what: "Photographs and racing records you send",
    where: "Email",
    use: "Designing your keepsake",
  },
];

const WE_DO_NOT = [
  "We do not keep a copy of your shipping address after your order has been delivered, beyond our order records.",
  "We do not sell or share your information with anyone else.",
  "We do not use your horse's photographs or finished items as samples unless you opt in.",
  "There are no accounts on this site, and we do not ask you to create one.",
];

export default function EnPrivacyPage() {
  return (
    <main className="w-full bg-white pt-20">
      <section className="w-full py-12 md:py-16">
        <div className="mx-auto max-w-[900px] px-4">
          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">Privacy</h1>

          <h2 className="mt-10 text-2xl font-bold text-gray-900">What do we collect, and why?</h2>
          <p className="mt-4 text-base leading-7 text-gray-700">We collect only what an order needs.</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse border-t-2 border-gray-900">
              <caption className="sr-only">What we collect, where, and what we use it for</caption>
              <thead>
                <tr className="border-b border-gray-300 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                  <th scope="col" className="py-3 pr-4">What</th>
                  <th scope="col" className="py-3 pr-4">Where it is collected</th>
                  <th scope="col" className="py-3">What we use it for</th>
                </tr>
              </thead>
              <tbody>
                {COLLECTED.map((row) => (
                  <tr key={row.what} className="border-b border-gray-300 align-top">
                    <th scope="row" className="py-3 pr-4 text-left text-base font-semibold text-gray-900">
                      {row.what}
                    </th>
                    <td className="py-3 pr-4 text-base text-gray-700">{row.where}</td>
                    <td className="py-3 text-base text-gray-700">{row.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">What do we not do?</h2>
          <ul className="mt-4 list-disc pl-5 text-base leading-7 text-gray-700">
            {WE_DO_NOT.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Who processes payments?</h2>
          <p className="mt-4 text-base leading-7 text-gray-700">
            Payments are processed by Stripe. Your card details go to Stripe and are never stored on this site.
          </p>

          <h2 className="mt-12 text-2xl font-bold text-gray-900">Questions</h2>
          <p className="mt-4 text-base leading-7 text-gray-700">
            If you want to know what we hold about you, or want it deleted, write to us on the{" "}
            <Link href="/en/contact" className="font-bold text-red-600 underline underline-offset-4">
              contact page
            </Link>{" "}
            or email{" "}
            <a href="mailto:ec.yuma@gmail.com" className="font-bold text-red-600 underline underline-offset-4">
              ec.yuma@gmail.com
            </a>{" "}
            and we will take care of it.
          </p>

          <p className="mt-12 text-base text-gray-700">
            See also the{" "}
            <Link href="/en/terms" className="font-bold text-red-600 underline underline-offset-4">
              terms of sale
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
