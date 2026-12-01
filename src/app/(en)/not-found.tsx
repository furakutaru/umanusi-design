import Link from "next/link";
import { NOT_FOUND } from "@/data/en/copy";

export default function EnNotFound() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">{NOT_FOUND.heading}</h1>
        <p className="mt-4 text-sm leading-7 text-gray-700">{NOT_FOUND.body}</p>
        <Link
          href="/en"
          className="mt-8 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
        >
          {NOT_FOUND.back}
        </Link>
      </div>
    </main>
  );
}
