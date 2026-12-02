import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";

export const metadata = enMetadata({
  title: "Checkout canceled",
  description: "Your checkout was canceled. You have not been charged.",
  path: "/en/order/cancel",
  index: false,
});

export default function EnOrderCancelPage() {
  return (
    <main className="w-full bg-white pt-20">
      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[640px] px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Checkout canceled</p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">You have not been charged</h1>
          <p className="mt-6 text-base leading-7 text-gray-700">
            The checkout was canceled before payment. You can pick your items again whenever you are ready.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/en/prices" className="rounded-md bg-gray-900 px-6 py-3 text-sm font-bold text-white">
              Back to prices
            </Link>
            <Link href="/en" className="text-sm font-bold text-red-600 underline underline-offset-4">
              Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
