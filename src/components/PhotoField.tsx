'use client';
import React, { useEffect, useRef, useState } from "react";
import { MAX_PHOTOS, preparePhoto, type PhotoAttachment } from "@/lib/photos";

interface PhotoFieldProps {
  photos: PhotoAttachment[];
  onChange: (photos: PhotoAttachment[]) => void;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  disabled?: boolean;
}

export const PhotoField = ({ photos, onChange, busy, onBusyChange, disabled = false }: PhotoFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  // 画面を離れるときに、プレビュー用のURLを解放する
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl)), []);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    // 同じ写真を外してから選び直せるようにする
    e.target.value = "";
    if (files.length === 0) return;

    const room = MAX_PHOTOS - photos.length;
    const messages: string[] = [];
    if (files.length > room) messages.push(`写真は${MAX_PHOTOS}枚までです。`);

    onBusyChange(true);
    const added: PhotoAttachment[] = [];
    let unreadable = 0;
    // スマートフォンのメモリを使いすぎないよう、1枚ずつ縮小する
    for (const file of files.slice(0, room)) {
      try {
        added.push(await preparePhoto(file));
      } catch {
        unreadable += 1;
      }
    }
    if (unreadable > 0) messages.push("読み込めない写真がありました。JPEGかPNGの写真をお選びください。");
    onChange([...photos, ...added]);
    setError(messages.join(""));
    onBusyChange(false);
  };

  const remove = (target: PhotoAttachment) => {
    URL.revokeObjectURL(target.previewUrl);
    onChange(photos.filter((photo) => photo.id !== target.id));
    setError("");
  };

  return (
    <div role="group" aria-labelledby="photo-field-label" className="flex flex-col gap-2">
      <span id="photo-field-label" className="text-sm font-semibold text-gray-800">
        写真（任意・{MAX_PHOTOS}枚まで）
      </span>

      {photos.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {photos.map((photo, i) => (
            <li key={photo.id} className="w-24">
              {/* 端末内の写真のプレビューのため next/image は使わない */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.previewUrl}
                alt={`添付する写真${i + 1}`}
                className="h-24 w-24 rounded-lg border border-gray-200 object-cover"
              />
              <button
                type="button"
                onClick={() => remove(photo)}
                disabled={disabled || busy}
                aria-label={`写真${i + 1}を外す`}
                className="w-full py-2 text-xs text-gray-600 underline disabled:opacity-60"
              >
                外す
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.length < MAX_PHOTOS && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || busy}
          className="rounded-lg border border-dashed border-gray-400 bg-white px-4 py-3 text-sm font-semibold text-gray-800 transition-colors hover:border-red-600 disabled:opacity-60"
        >
          {busy ? "写真を準備中…" : photos.length > 0 ? "写真を追加" : "写真を選ぶ"}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleSelect}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
      <span className="text-xs text-gray-600">スマートフォンの写真で大丈夫です。</span>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

/** 送信完了画面で、写真だけ届かなかったことを伝える */
export const PhotoFailedNote = () => (
  <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-4 text-left text-sm leading-7 text-gray-800">
    お写真の一部または全部を受け取れませんでした。お手数ですが、こちらからお送りするメールへの返信に添付してください。
  </p>
);
