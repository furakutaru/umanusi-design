import Link from "next/link";
import { NOT_FOUND } from "@/data/en/copy";
import { PACKAGES, SITE_PAGES, SITE_URL } from "@/data/en/catalog";

// 推測したURLが外れたときの着地点。実在するページを並べ、llms.txt への道も示す。
const LINK = "font-bold text-red-600 underline underline-offset-4 hover:text-red-700";

export default function EnNotFound() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4">
        <h1 className="text-center text-2xl font-bold text-gray-900">{NOT_FOUND.heading}</h1>
        <p className="mt-4 text-center text-sm leading-7 text-gray-700">{NOT_FOUND.body}</p>

        <ul className="mt-8 border-t-2 border-gray-900 text-sm">
          {PACKAGES.map((pkg) => (
            <li key={pkg.id} className="border-b border-gray-300 py-3">
              <Link href={pkg.path} className={LINK}>
                {pkg.name}
              </Link>
            </li>
          ))}
          {SITE_PAGES.map((page) => (
            <li key={page.path} className="border-b border-gray-300 py-3">
              <Link href={page.path} className={LINK}>
                {page.name}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs leading-6 text-gray-600">
          {NOT_FOUND.llmsNote}{" "}
          <a href={`${SITE_URL}/llms.txt`} className={LINK}>
            {`${SITE_URL}/llms.txt`}
          </a>
        </p>

        <div className="mt-8 text-center">
          <Link
            href="/en"
            className="inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
          >
            {NOT_FOUND.back}
          </Link>
        </div>
      </div>
    </main>
  );
}
