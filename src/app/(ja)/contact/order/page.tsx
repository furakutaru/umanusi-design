'use client';
import React, { useRef, useState } from "react";
import Link from "next/link";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import { AWARENESS_OPTIONS, REPLY_TIME } from "@/data/contact";
import { PhotoFailedNote, PhotoField } from "@/components/PhotoField";
import { postInquiry, type PhotoAttachment } from "@/lib/photos";

const ITEM_OPTIONS = [
  "名刺",
  "トレカ",
  "アクスタ",
  "横断幕",
  "タオル",
  "ぬいぐるみ",
  "ロゴ",
  "蹄鉄盾",
  "Tシャツ",
  "シール・ステッカー",
  "記念冊子",
  "その他",
  "未定・相談したい",
];

const CONTACT_METHOD_OPTIONS = ["メール", "X DM", "LINE", "指定なし"];

const PAYMENT_OPTIONS = ["銀行振込", "PayPay", "PayPal（クレジットカード）", "未定・相談したい"];

export default function OrderFormPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [contactMethod, setContactMethod] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [awareness, setAwareness] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [photos, setPhotos] = useState<PhotoAttachment[]>([]);
  const [photosBusy, setPhotosBusy] = useState(false);
  const [photosFailed, setPhotosFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  const toggleItem = (value: string) => {
    setItems((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const toggleAwareness = (value: string) => {
    setAwareness((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const startedRef = useRef(false);
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    sendEvent("contact_form_start", { form: "order_request" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting" || photosBusy) return;
    if (items.length === 0) {
      setStatus("error");
      return;
    }
    setStatus("submitting");

    try {
      const result = await postInquiry(
        "/api/contact/order",
        {
          name,
          email,
          items,
          contactMethod,
          deadline,
          message,
          paymentMethod,
          awareness,
          agree,
          utm: getStoredUtm(),
        },
        photos
      );

      sendEvent("contact_form_submit", { form: "order_request", photos: photos.length });
      setPhotosFailed(result.photosFailed);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <main className="min-h-screen bg-gray-50 pb-20 pt-28">
        <div className="mx-auto max-w-[600px] px-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900">送信しました</h1>
          <p className="mt-4 text-sm leading-7 text-gray-700">
            ご依頼ありがとうございます。
            <br />
            内容を確認のうえ、{REPLY_TIME}を目安に、ご記入いただいたメールアドレスへご連絡いたします。
          </p>
          {photosFailed && <PhotoFailedNote />}
          <Link
            href="/"
            className="mt-8 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
          >
            トップページへ戻る
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">制作を依頼する</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">
          詳しい仕様が決まっていなくても大丈夫です。わかる範囲でご記入ください。
        </p>

        <form onSubmit={handleSubmit} onFocus={handleFormStart} className="mt-8 flex flex-col gap-6">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              お名前 <span className="text-red-600">必須</span>
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              メールアドレス <span className="text-red-600">必須</span>
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-semibold text-gray-800">
              ご希望のデザインの種類（複数可） <span className="text-red-600">必須</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {ITEM_OPTIONS.map((option) => (
                <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={items.includes(option)}
                    onChange={() => toggleItem(option)}
                    className="h-4 w-4"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">ご希望の連絡手段</span>
            <select
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            >
              <option value="">選択してください</option>
              {CONTACT_METHOD_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">希望納期（特になければ空欄可）</span>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="例）来月のレースまでに"
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              ご依頼内容の詳細 <span className="text-red-600">必須</span>
            </span>
            <textarea
              required
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
            <span className="text-xs text-gray-500">
              サイズ・枚数などの細かい仕様は、送信後にメールで確認させていただきます。写真以外の参考資料はメールでお送りください。
            </span>
          </label>

          <PhotoField
            photos={photos}
            onChange={setPhotos}
            busy={photosBusy}
            onBusyChange={setPhotosBusy}
            disabled={status === "submitting"}
          />

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-semibold text-gray-800">お支払い方法</legend>
            {PAYMENT_OPTIONS.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option}
                  checked={paymentMethod === option}
                  onChange={() => setPaymentMethod(option)}
                  className="h-4 w-4"
                />
                {option}
              </label>
            ))}
            <span className="text-xs text-gray-500">
              お支払いは商品到着後1週間以内にお願いしております（先払い不要）。
            </span>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-semibold text-gray-800">
              UMANUSI Designを何でお知りになりましたか
            </legend>
            {AWARENESS_OPTIONS.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={awareness.includes(option)}
                  onChange={() => toggleAwareness(option)}
                  className="h-4 w-4"
                />
                {option}
              </label>
            ))}
          </fieldset>

          <label className="flex items-start gap-2 border-t border-gray-200 pt-6 text-sm text-gray-700">
            <input
              type="checkbox"
              required
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              制作開始後のキャンセルはお受けできないこと、および
              <Link href="/privacy" className="underline">
                個人情報の取り扱い
              </Link>
              に同意する <span className="text-red-600">必須</span>
            </span>
          </label>

          {status === "error" && (
            <p className="text-sm text-red-600">
              {items.length === 0
                ? "ご希望のデザインの種類を1つ以上選択してください。"
                : "送信に失敗しました。お手数ですが時間をおいて再度お試しください。"}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "submitting" || photosBusy}
            className="rounded-full bg-red-600 py-4 text-base font-bold text-white transition-all duration-200 ease-out hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "submitting" ? (photos.length > 0 ? "写真を送信中…" : "送信中…") : "依頼内容を送信する"}
          </button>
          <p className="-mt-3 text-center text-sm text-gray-600">{REPLY_TIME}を目安にご連絡します。</p>
        </form>
      </div>
    </main>
  );
}
