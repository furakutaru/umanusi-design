'use client';
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import {
  ENQUIRY_TYPES,
  OPTIONS,
  PACKAGES,
  formatPackagePrice,
  formatUsd,
  getPackage,
  orderChoiceName,
  type OptionId,
} from "@/data/en/catalog";
import { EXCLUSIVE_GROUPS, MAX_EXTRA_STANDS } from "@/lib/enOrderOptions";
import { ORDER_PAGE } from "@/data/en/copy";

const INPUT_CLASS =
  "rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none";

export default function EnOrderPage() {
  const [packageId, setPackageId] = useState("");
  const [horseName, setHorseName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [agree, setAgree] = useState(false);
  const [picked, setPicked] = useState<Partial<Record<OptionId, number>>>({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "redirecting" | "done" | "error">("idle");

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

  const selectedPackage = getPackage(packageId);
  const isPackage = !!selectedPackage;
  // 価格が決まっているオプションだけ選べる。30 cm は個別見積り。
  const selectableOptions = (selectedPackage?.optionIds ?? []).map((id) => OPTIONS[id]).filter((o) => o.priceUsd !== null);
  const hasQuotedOption = (selectedPackage?.optionIds ?? []).some((id) => OPTIONS[id].priceUsd === null);
  const optionList = Object.entries(picked).map(([id, quantity]) => ({ id, quantity }));
  const total =
    (selectedPackage?.priceUsd ?? 0) +
    optionList.reduce((sum, o) => sum + (OPTIONS[o.id as OptionId].priceUsd ?? 0) * o.quantity, 0);

  const changePackage = (id: string) => {
    setPackageId(id);
    setPicked({}); // パッケージごとに選べるオプションが違う
  };

  const toggleOption = (id: OptionId, checked: boolean) => {
    setPicked((prev) => {
      const next = { ...prev };
      if (!checked) {
        delete next[id];
        return next;
      }
      // 同時に選べない組み合わせは、後から選んだほうに入れ替える
      for (const group of EXCLUSIVE_GROUPS) {
        if (group.includes(id)) for (const other of group) delete next[other];
      }
      next[id] = 1;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting" || status === "redirecting") return;

    // ブラウザ標準の入力チェックは端末の言語で出るため、ここで英語のメッセージを出す
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!packageId) return setFormError(ORDER_PAGE.errorPackage);
    if (!horseName.trim()) return setFormError(ORDER_PAGE.errorHorse);
    if (!EMAIL_PATTERN.test(email.trim())) return setFormError(ORDER_PAGE.errorEmail);
    if (!agree) return setFormError(ORDER_PAGE.errorAgree);
    setFormError("");
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact/en-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId, horseName, email, website, agree, options: optionList, utm: getStoredUtm() }),
      });
      if (!res.ok) throw new Error("submit_failed");

      sendEvent("contact_form_submit", { form: "en_order", package: packageId });

      // パッケージ注文は Stripe Checkout へ。見積り系、または Checkout を作れなかったときは従来どおりメール対応。
      if (isPackage) {
        try {
          const checkout = await fetch("/api/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ packageId, email, horseName, options: optionList }),
          });
          const data = checkout.ok ? await checkout.json() : null;
          if (data?.url) {
            setStatus("redirecting");
            window.location.assign(data.url);
            return;
          }
        } catch {
          // 下の done 画面へ
        }
      }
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

        <form noValidate onSubmit={handleSubmit} onFocus={handleFormStart} className="mt-8 flex flex-col gap-6">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              {ORDER_PAGE.packageLabel} <span className="text-red-600">{ORDER_PAGE.required}</span>
            </span>
            <select
              required
              value={packageId}
              onChange={(event) => changePackage(event.target.value)}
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

          {selectableOptions.length > 0 && (
            <fieldset className="flex flex-col gap-3">
              <legend className="text-sm font-semibold text-gray-800">{ORDER_PAGE.optionsLabel}</legend>
              {selectableOptions.map((option) => {
                const quantity = picked[option.id];
                return (
                  <div key={option.id} className="rounded-lg border border-gray-300 bg-white p-3">
                    <label className="flex items-start gap-2 text-sm text-gray-800">
                      <input
                        type="checkbox"
                        checked={quantity !== undefined}
                        onChange={(event) => toggleOption(option.id, event.target.checked)}
                        className="mt-0.5 h-4 w-4"
                      />
                      <span className="flex-1">
                        <span className="font-semibold">{option.name}</span>{" "}
                        <span className="text-gray-600">+{formatUsd(option.priceUsd ?? 0)}</span>
                        <span className="mt-0.5 block text-xs text-gray-500">{option.detail}</span>
                      </span>
                    </label>
                    {option.id === "extra-stand" && quantity !== undefined && (
                      <label className="ml-6 mt-2 flex items-center gap-2 text-sm text-gray-700">
                        {ORDER_PAGE.quantityLabel}
                        <input
                          type="number"
                          min={1}
                          max={MAX_EXTRA_STANDS}
                          value={quantity}
                          onChange={(event) => {
                            const n = Math.min(MAX_EXTRA_STANDS, Math.max(1, Math.floor(Number(event.target.value) || 1)));
                            setPicked((prev) => ({ ...prev, "extra-stand": n }));
                          }}
                          className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                        />
                      </label>
                    )}
                  </div>
                );
              })}
              {hasQuotedOption && <p className="text-xs leading-5 text-gray-500">{ORDER_PAGE.quotedOptionNote}</p>}
            </fieldset>
          )}

          {selectedPackage && (
            <p className="flex items-baseline justify-between border-t border-gray-200 pt-4 text-sm text-gray-700">
              <span>{selectedPackage.priceFrom && optionList.length === 0 ? ORDER_PAGE.totalFromLabel : ORDER_PAGE.totalLabel}</span>
              <span className="text-xl font-bold text-gray-900">{formatUsd(total)}</span>
            </p>
          )}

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

          {formError && (
            <p role="alert" className="text-sm text-red-600">
              {formError}
            </p>
          )}
          {status === "error" && <p className="text-sm text-red-600">{ORDER_PAGE.error}</p>}

          <button
            type="submit"
            disabled={status === "submitting" || status === "redirecting"}
            className="rounded-full bg-red-600 py-4 text-base font-bold text-white transition-all duration-200 ease-out hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "redirecting"
              ? ORDER_PAGE.redirecting
              : status === "submitting"
                ? ORDER_PAGE.submitting
                : isPackage
                  ? ORDER_PAGE.submitPay
                  : ORDER_PAGE.submit}
          </button>
        </form>
      </div>
    </main>
  );
}
