'use client';
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import { ENQUIRY_TYPES, PACKAGES, formatPackagePrice, orderChoiceName } from "@/data/en/catalog";
import { ORDER_PAGE } from "@/data/en/copy";

const INPUT_CLASS =
  "rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none";

export default function EnOrderPage() {
  const [packageId, setPackageId] = useState("");
  const [horseName, setHorseName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  // 静的ページのまま ?package= を読むため、useSearchParams ではなく location を使う
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("package");
    if (requested && orderChoiceName(requested)) setPackageId(requested);
  }, []);

  const startedRef = useRef(false);
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    sendEvent("contact_form_start", { form: "en_order" });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact/en-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId, horseName, email, website, agree, utm: getStoredUtm() }),
      });
      if (!res.ok) throw new Error("submit_failed");

      sendEvent("contact_form_submit", { form: "en_order", package: packageId });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <main className="min-h-screen bg-gray-50 pb-20 pt-28">
        <div className="mx-auto max-w-[600px] px-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900">{ORDER_PAGE.doneHeading}</h1>
          <p className="mt-4 text-sm leading-7 text-gray-700">{ORDER_PAGE.doneBody}</p>
          <Link
            href="/en"
            className="mt-8 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
          >
            {ORDER_PAGE.doneBack}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{ORDER_PAGE.h1}</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">{ORDER_PAGE.lead}</p>

        <form onSubmit={handleSubmit} onFocus={handleFormStart} className="mt-8 flex flex-col gap-6">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              {ORDER_PAGE.packageLabel} <span className="text-red-600">{ORDER_PAGE.required}</span>
            </span>
            <select
              required
              value={packageId}
              onChange={(event) => setPackageId(event.target.value)}
              className={`${INPUT_CLASS} bg-white`}
            >
              <option value="">{ORDER_PAGE.packagePlaceholder}</option>
              {PACKAGES.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {`${pkg.name} — ${formatPackagePrice(pkg)}`}
                </option>
              ))}
              {ENQUIRY_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              {ORDER_PAGE.horseLabel} <span className="text-red-600">{ORDER_PAGE.required}</span>
            </span>
            <input
              type="text"
              required
              maxLength={120}
              value={horseName}
              onChange={(event) => setHorseName(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              {ORDER_PAGE.emailLabel} <span className="text-red-600">{ORDER_PAGE.required}</span>
            </span>
            <input
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          {/* 自動送信対策。人には見えない欄で、入力があれば送信を破棄する。 */}
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>

          <p className="text-xs leading-5 text-gray-500">{ORDER_PAGE.note}</p>

          <label className="flex items-start gap-2 border-t border-gray-200 pt-6 text-sm text-gray-700">
            <input
              type="checkbox"
              required
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              {ORDER_PAGE.agree}{" "}
              <Link href="/en/terms" target="_blank" className="underline">
                Terms of sale
              </Link>{" "}
              <span className="text-red-600">{ORDER_PAGE.required}</span>
            </span>
          </label>

          {status === "error" && <p className="text-sm text-red-600">{ORDER_PAGE.error}</p>}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-full bg-red-600 py-4 text-base font-bold text-white transition-all duration-200 ease-out hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "submitting" ? ORDER_PAGE.submitting : ORDER_PAGE.submit}
          </button>
        </form>
      </div>
    </main>
  );
}
