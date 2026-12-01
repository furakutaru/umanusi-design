'use client';
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface HoloTiltCardProps {
  src: string;
  alt: string;
  /** 元写真のピクセル寸法 */
  sourceWidth: number;
  sourceHeight: number;
  /** 元写真の中でカードが写っている範囲（px） */
  crop: { x: number; y: number; width: number; height: number };
  priority?: boolean;
  className?: string;
}

const MAX_TILT_DEG = 12;

// 実物のトレカ写真を、ポインタに追従して傾け、ホログラムの光沢を動かす。
// マウスなど精密なポインタがあり、かつ「動きを減らす」設定でないときだけ動く。
export const HoloTiltCard = ({
  src,
  alt,
  sourceWidth,
  sourceHeight,
  crop,
  priority = false,
  className = "",
}: HoloTiltCardProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(finePointer.matches && !reducedMotion.matches);
    update();
    finePointer.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);
    return () => {
      finePointer.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const setVars = (x: number, y: number) => {
    const el = wrapRef.current;
    if (!el) return;
    // x, y は 0〜1（カード内のポインタ位置）
    el.style.setProperty("--holo-rx", `${((0.5 - y) * 2 * MAX_TILT_DEG).toFixed(2)}deg`);
    el.style.setProperty("--holo-ry", `${((x - 0.5) * 2 * MAX_TILT_DEG).toFixed(2)}deg`);
    el.style.setProperty("--holo-px", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--holo-py", `${(y * 100).toFixed(1)}%`);
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => setVars(x, y));
    if (!active) setActive(true);
  };

  const handleLeave = () => {
    if (!enabled) return;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    setVars(0.5, 0.5);
    setActive(false);
  };

  const imageStyle: React.CSSProperties = {
    width: `${(sourceWidth / crop.width) * 100}%`,
    height: `${(sourceHeight / crop.height) * 100}%`,
    left: `${(-crop.x / crop.width) * 100}%`,
    top: `${(-crop.y / crop.height) * 100}%`,
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={className}
      style={{ perspective: "1100px" }}
    >
      <div
        className="relative w-full overflow-hidden rounded-[4.5%] shadow-2xl"
        style={{
          aspectRatio: `${crop.width} / ${crop.height}`,
          transform: "rotateX(var(--holo-rx, 0deg)) rotateY(var(--holo-ry, 0deg))",
          transition: active ? "transform 80ms linear" : "transform 500ms cubic-bezier(0.4,0,0.2,1)",
          willChange: enabled ? "transform" : undefined,
        }}
      >
        <Image
          src={src}
          alt={alt}
          width={sourceWidth}
          height={sourceHeight}
          priority={priority}
          sizes="(max-width: 768px) 90vw, 560px"
          className="absolute max-w-none select-none"
          style={imageStyle}
          draggable={false}
        />
        {/* ホログラムの虹色の帯。ポインタ位置で流れる。 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, rgba(255,0,128,0.55) 0%, rgba(255,214,0,0.55) 9%, rgba(0,255,170,0.55) 18%, rgba(0,153,255,0.55) 27%, rgba(190,0,255,0.55) 36%, rgba(255,0,128,0.55) 45%)",
            backgroundSize: "220% 220%",
            backgroundPosition: "var(--holo-px, 50%) var(--holo-py, 50%)",
            mixBlendMode: "color-dodge",
            opacity: active ? 0.42 : 0.14,
            transition: "opacity 300ms ease-out",
          }}
        />
        {/* 光源の映り込み */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at var(--holo-px, 50%) var(--holo-py, 50%), rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 45%)",
            mixBlendMode: "overlay",
            opacity: active ? 0.9 : 0,
            transition: "opacity 300ms ease-out",
          }}
        />
      </div>
    </div>
  );
};

export default HoloTiltCard;
