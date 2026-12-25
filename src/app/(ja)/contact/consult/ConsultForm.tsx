'use client';
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import { AWARENESS_OPTIONS, PAYMENT_REASSURANCE, REPLY_TIME } from "@/data/contact";
import { PhotoFailedNote, PhotoField } from "@/components/PhotoField";
import { postInquiry, type PhotoAttachment } from "@/lib/photos";

interface ConsultFormProps {
  itemNames: Record<string, string>;
}

export const ConsultForm = ({ itemNames }: ConsultFormProps) => {
  const [itemId, setItemId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [awareness, setAwareness] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [photos, setPhotos] = useState<PhotoAttachment[]>([]);
  const [photosBusy, setPhotosBusy] = useState(false);
  const [photosFailed, setPhotosFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  // 商品ページから来た場合（?item=商品id）、相談する商品を引き継ぐ
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("item") ?? "";
    if (Object.hasOwn(itemNames, id)) setItemId(id);
  }, [itemNames]);

  const toggleAwareness = (value: string) => {
    setAwareness((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const startedRef = useRef(false);
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    sendEvent("contact_form_start", { form: "consult", item: itemId || undefined });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting" || photosBusy) return;
    setStatus("submitting");

    try {
      const result = await postInquiry(
        "/api/contact/consult",
        {
          name,
          email,
          message,
          itemId,
          awareness,
          agree,
          utm: getStoredUtm(),
        },
        photos
      );

      sendEvent("contact_form_submit", { form: "consult", item: itemId || undefined, photos: photos.length });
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
            ご相談ありがとうございます。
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
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">まずは相談してみる</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">
          「こんなことは可能でしょうか？」という段階で構いません。お名前は任意です。
        </p>
        <p className="mt-1 text-sm leading-6 text-gray-600">{PAYMENT_REASSURANCE}</p>

        <form onSubmit={handleSubmit} onFocus={handleFormStart} className="mt-8 flex flex-col gap-6">
          {itemId && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-gray-800">
                <span className="block text-xs text-gray-500">ご相談のアイテム</span>
                <span className="font-bold">{itemNames[itemId]}</span>
              </p>
              <button
                type="button"
                onClick={() => setItemId("")}
                className="flex-none py-2 text-xs text-gray-600 underline"
              >
                指定を外す
              </button>
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">お名前（ニックネーム可）</span>
            <input
              type="text"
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

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-gray-800">
              お問い合わせ内容 <span className="text-red-600">必須</span>
            </span>
            {!itemId && (
              <span className="text-xs text-gray-600">「○○号で何か作りたい」だけでも大丈夫です。</span>
            )}
            <textarea
              required
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                itemId
                  ? "例）愛馬の初勝利の記念に作りたい。費用と納期の目安を知りたい"
                  : "例）愛馬の引退記念に何か作りたいが、何がいいか決まっていない"
              }
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none"
            />
          </label>

          <PhotoField
            photos={photos}
            onChange={setPhotos}
            busy={photosBusy}
            onBusyChange={setPhotosBusy}
            disabled={status === "submitting"}
          />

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
              <Link href="/privacy" className="underline">
                個人情報の取り扱い
              </Link>
              に同意する <span className="text-red-600">必須</span>
            </span>
          </label>

          {status === "error" && (
            <p className="text-sm text-red-600">
              送信に失敗しました。お手数ですが時間をおいて再度お試しください。
            </p>
          )}

          <button
            type="submit"
            disabled={status === "submitting" || photosBusy}
            className="rounded-full bg-red-600 py-4 text-base font-bold text-white transition-all duration-200 ease-out hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "submitting" ? (photos.length > 0 ? "写真を送信中…" : "送信中…") : "まずは相談してみる"}
          </button>
          <p className="-mt-3 text-center text-sm text-gray-600">{REPLY_TIME}を目安にご連絡します。</p>
        </form>
      </div>
    </main>
  );
};
