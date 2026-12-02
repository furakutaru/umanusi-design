import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";

export const metadata = enMetadata({
  title: "Payment received",
  description: "Thank you for your order with UMANUSI Design.",
  path: "/en/order/success",
  index: false,
});

export default function EnOrderSuccessPage() {
  return (
    <main className="w-full bg-white pt-20">
      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[640px] px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-red-600">Payment received</p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">Thank you for your order</h1>
          <p className="mt-6 text-base leading-7 text-gray-700">
            Your payment went through. A receipt from Stripe is on its way to your email.
          </p>
          <p className="mt-4 text-base leading-7 text-gray-700">
            We will email you shortly to confirm the details of your order. Nothing is produced until you approve the
            digital proof.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/en" className="rounded-md bg-gray-900 px-6 py-3 text-sm font-bold text-white">
              Back to home
            </Link>
            <Link href="/en/terms" className="text-sm font-bold text-red-600 underline underline-offset-4">
              Terms of sale
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
