'use client';
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import {
  ENQUIRY_TYPES,
  OPTIONS,
  OPTION_UNIT_LABEL,
  PACKAGES,
  formatPackagePrice,
  formatUsd,
  getPackage,
  orderChoiceName,
  type OptionId,
  type Package,
} from "@/data/en/catalog";
import { EXCLUSIVE_GROUPS, MAX_EXTRA_STANDS, ORDER_LEVEL_OPTIONS } from "@/lib/enOrderOptions";
import { ORDER_PAGE } from "@/data/en/copy";

const INPUT_CLASS =
  "rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none";

export default function EnOrderPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]); // 選んだパッケージ（複数可）
  const [enquiryId, setEnquiryId] = useState(""); // 見積り系（パッケージとは同時に選べない）
  const [pickedByPackage, setPickedByPackage] = useState<Record<string, Partial<Record<OptionId, number>>>>({});
  const [horseName, setHorseName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [agree, setAgree] = useState(false);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "redirecting" | "done" | "error">("idle");

  // 静的ページのまま ?package= を読むため、useSearchParams ではなく location を使う
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("package");
    if (!requested) return;
    if (getPackage(requested)) setSelectedIds([requested]);
    else if (orderChoiceName(requested)) setEnquiryId(requested);
  }, []);

  const startedRef = useRef(false);
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    sendEvent("contact_form_start", { form: "en_order" });
  };

  // 画面の並びはカタログ順（先頭がメインのパッケージ。Airtable の「パッケージ」にはこれが入る）
  const selectedPackages = PACKAGES.filter((pkg) => selectedIds.includes(pkg.id));
  const isPackage = selectedPackages.length > 0;
  const orderItems = selectedPackages.map((pkg) => ({
    packageId: pkg.id,
    options: Object.entries(pickedByPackage[pkg.id] ?? {}).map(([id, quantity]) => ({ id, quantity })),
  }));
  const hasOptions = orderItems.some((item) => item.options.length > 0);
  const total = orderItems.reduce(
    (sum, item) =>
      sum +
      (getPackage(item.packageId)?.priceUsd ?? 0) +
      item.options.reduce((acc, o) => acc + (OPTIONS[o.id as OptionId].priceUsd ?? 0) * o.quantity, 0),
    0
  );
  const showExpressNote = selectedPackages.length > 1 && selectedPackages.some((pkg) => pkg.optionIds.includes("express"));

  const togglePackage = (id: string, checked: boolean) => {
    setEnquiryId(""); // 見積りとは同時に選べない
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    if (!checked) {
      setPickedByPackage((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const changeEnquiry = (id: string) => {
    setEnquiryId(id);
    if (id) {
      setSelectedIds([]);
      setPickedByPackage({});
    }
  };

  const toggleOption = (packageId: string, id: OptionId, checked: boolean) => {
    setPickedByPackage((prev) => {
      const next = { ...prev };
      const mine = { ...(next[packageId] ?? {}) };
      if (!checked) {
        delete mine[id];
        next[packageId] = mine;
        return next;
      }
      // 同時に選べない組み合わせは、後から選んだほうに入れ替える
      for (const group of EXCLUSIVE_GROUPS) {
        if (group.includes(id)) for (const other of group) delete mine[other];
      }
      mine[id] = 1;
      next[packageId] = mine;
      // 注文全体で 1 回だけのオプション（Express shipping）は、ほかのパッケージ側を外す
      if (ORDER_LEVEL_OPTIONS.includes(id)) {
        for (const other of Object.keys(next)) {
          if (other !== packageId && next[other]?.[id] !== undefined) {
            const rest = { ...next[other] };
            delete rest[id];
            next[other] = rest;
          }
        }
      }
      return next;
    });
  };

  const setExtraStands = (packageId: string, n: number) =>
    setPickedByPackage((prev) => ({ ...prev, [packageId]: { ...(prev[packageId] ?? {}), "extra-stand": n } }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting" || status === "redirecting") return;

    // ブラウザ標準の入力チェックは端末の言語で出るため、ここで英語のメッセージを出す
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!isPackage && !enquiryId) return setFormError(ORDER_PAGE.errorPackage);
    if (!horseName.trim()) return setFormError(ORDER_PAGE.errorHorse);
    if (!EMAIL_PATTERN.test(email.trim())) return setFormError(ORDER_PAGE.errorEmail);
    if (!agree) return setFormError(ORDER_PAGE.errorAgree);
    setFormError("");
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact/en-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // 複数パッケージは items。packageId は先頭（メイン）のパッケージ、または見積り系の ID
          packageId: isPackage ? selectedPackages[0].id : enquiryId,
          ...(isPackage ? { items: orderItems } : {}),
          horseName,
          email,
          website,
          agree,
          utm: getStoredUtm(),
        }),
      });
      if (!res.ok) throw new Error("submit_failed");

      sendEvent("contact_form_submit", {
        form: "en_order",
        package: isPackage ? selectedPackages.map((pkg) => pkg.id).join(",") : enquiryId,
      });

      // パッケージ注文は、サーバーが作った Stripe Checkout へ。見積り系、または Checkout を作れなかったときは、メール対応の完了画面。
      const data = (await res.json().catch(() => null)) as { url?: string } | null;
      if (data?.url) {
        setStatus("redirecting");
        window.location.assign(data.url);
        return;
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
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-semibold text-gray-800">
              {ORDER_PAGE.packageLabel} <span className="text-red-600">{ORDER_PAGE.required}</span>
            </legend>
            <p className="text-xs leading-5 text-gray-500">{ORDER_PAGE.packageHint}</p>
            {PACKAGES.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                checked={selectedIds.includes(pkg.id)}
                picked={pickedByPackage[pkg.id] ?? {}}
                onToggle={(checked) => togglePackage(pkg.id, checked)}
                onToggleOption={(id, checked) => toggleOption(pkg.id, id, checked)}
                onExtraStands={(n) => setExtraStands(pkg.id, n)}
              />
            ))}
            {showExpressNote && <p className="text-xs leading-5 text-gray-500">{ORDER_PAGE.expressNote}</p>}
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">{ORDER_PAGE.enquiryLabel}</span>
            <select
              value={enquiryId}
              onChange={(event) => changeEnquiry(event.target.value)}
              className={`${INPUT_CLASS} bg-white`}
            >
              <option value="">{ORDER_PAGE.enquiryPlaceholder}</option>
              {ENQUIRY_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            {enquiryId && <span className="text-xs leading-5 text-gray-500">{ORDER_PAGE.enquiryNote}</span>}
          </label>

          {isPackage && (
            <p className="flex items-baseline justify-between border-t border-gray-200 pt-4 text-sm text-gray-700">
              <span>{selectedPackages.some((pkg) => pkg.priceFrom) && !hasOptions ? ORDER_PAGE.totalFromLabel : ORDER_PAGE.totalLabel}</span>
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

// パッケージ 1 つ分のチェックボックス。チェックすると、そのパッケージのオプションが下に出る。
function PackageCard({
  pkg,
  checked,
  picked,
  onToggle,
  onToggleOption,
  onExtraStands,
}: {
  pkg: Package;
  checked: boolean;
  picked: Partial<Record<OptionId, number>>;
  onToggle: (checked: boolean) => void;
  onToggleOption: (id: OptionId, checked: boolean) => void;
  onExtraStands: (n: number) => void;
}) {
  // 価格が決まっているオプションだけ選べる。30 cm は個別見積り。
  const selectableOptions = pkg.optionIds.map((id) => OPTIONS[id]).filter((o) => o.priceUsd !== null);
  const hasQuotedOption = pkg.optionIds.some((id) => OPTIONS[id].priceUsd === null);

  return (
    <div className={`rounded-lg border bg-white p-3 ${checked ? "border-red-600" : "border-gray-300"}`}>
      <label className="flex items-start gap-2 text-sm text-gray-800">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onToggle(event.target.checked)}
          className="mt-0.5 h-4 w-4"
        />
        <span className="flex-1">
          <span className="font-semibold">{pkg.name}</span> <span className="text-gray-600">— {formatPackagePrice(pkg)}</span>
          <span className="mt-0.5 block text-xs text-gray-500">{pkg.oneLine}</span>
        </span>
      </label>

      {checked && selectableOptions.length > 0 && (
        <fieldset className="ml-6 mt-3 flex flex-col gap-3 border-t border-gray-200 pt-3">
          <legend className="text-xs font-semibold text-gray-700">{ORDER_PAGE.optionsLabel}</legend>
          {selectableOptions.map((option) => {
            const quantity = picked[option.id];
            return (
              <div key={option.id} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <label className="flex items-start gap-2 text-sm text-gray-800">
                  <input
                    type="checkbox"
                    checked={quantity !== undefined}
                    onChange={(event) => onToggleOption(option.id, event.target.checked)}
                    className="mt-0.5 h-4 w-4"
                  />
                  <span className="flex-1">
                    <span className="font-semibold">{option.name}</span>{" "}
                    <span className="text-gray-600">
                      +{formatUsd(option.priceUsd ?? 0)}
                      {option.unit === "order" ? "" : ` ${OPTION_UNIT_LABEL[option.unit]}`}
                    </span>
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
                      onChange={(event) =>
                        onExtraStands(Math.min(MAX_EXTRA_STANDS, Math.max(1, Math.floor(Number(event.target.value) || 1))))
                      }
                      className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
                    />
                    <span className="text-xs text-gray-500">{`${ORDER_PAGE.standTotal(quantity)}`}</span>
                  </label>
                )}
              </div>
            );
          })}
          {hasQuotedOption && <p className="text-xs leading-5 text-gray-500">{ORDER_PAGE.quotedOptionNote}</p>}
        </fieldset>
      )}
    </div>
  );
}
