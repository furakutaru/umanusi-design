'use client';
import React, { useState } from "react";
import Image from "next/image";

export interface BeforeAfterPair {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  /** 画像の縦横比（幅 / 高さ） */
  aspectRatio: number;
  /** スライダーの下に出す説明（省略可） */
  caption?: string;
  /** 右上のラベル（省略時は "Our design"） */
  afterLabel?: string;
}

interface BeforeAfterSliderProps {
  /** 画像ペアが未登録（undefined）の間は何も表示しない */
  pair?: BeforeAfterPair;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

// プルーフ承認の疑似体験：元の写真 → デザイン済み をスライダーで見比べる。
export const BeforeAfterSlider = ({
  pair,
  beforeLabel = "Your photo",
  afterLabel = "Our design",
  className = "",
}: BeforeAfterSliderProps) => {
  const [position, setPosition] = useState(50);

  if (!pair) return null;

  return (
    <figure className={className}>
      <div
        className="relative w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
        style={{ aspectRatio: String(pair.aspectRatio) }}
      >
        <Image src={pair.after} alt={pair.afterAlt} fill sizes="(max-width: 900px) 100vw, 900px" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Image src={pair.before} alt={pair.beforeAlt} fill sizes="(max-width: 900px) 100vw, 900px" className="object-cover" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
          style={{ left: `${position}%` }}
        />
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
          {pair.afterLabel ?? afterLabel}
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label="Compare your photo with our design"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      {pair.caption && <figcaption className="mt-3 text-xs text-gray-500">{pair.caption}</figcaption>}
    </figure>
  );
};

export default BeforeAfterSlider;
