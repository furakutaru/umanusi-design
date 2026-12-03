import Link from "next/link";
import { enMetadata } from "@/lib/enMetadata";
import { CONTACT_PAGE } from "@/data/en/copy";
import ContactThanksTracker from "./ContactThanksTracker";

export const metadata = enMetadata({
  title: "Message received",
  description: "Thank you for contacting UMANUSI Design.",
  path: "/en/contact/thanks",
  index: false,
});

export default function EnContactThanksPage() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <ContactThanksTracker />
      <div className="mx-auto max-w-[600px] px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">{CONTACT_PAGE.doneHeading}</h1>
        <p className="mt-4 text-sm leading-7 text-gray-700">{CONTACT_PAGE.doneBody}</p>
        <Link
          href="/en"
          className="mt-8 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
        >
          {CONTACT_PAGE.doneBack}
        </Link>
      </div>
    </main>
  );
}
