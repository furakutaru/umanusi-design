'use client';
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createHoloRenderer } from "@/lib/holoRenderer";

interface CardFace {
  src: string;
  alt: string;
}

interface HoloFlipCardProps {
  front: CardFace;
  back: CardFace;
  width: number;
  height: number;
}

type Light = { x: number; y: number };

const TILT_DEG = 22;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** キラ加工を描くキャンバス。WebGL が使えない端末では CSS だけの簡易版に切り替える */
const HoloLayer = ({ light, active }: { light: React.RefObject<Light>; active: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const renderer = createHoloRenderer(canvas);
    if (!renderer) {
      setUnsupported(true);
      return;
    }

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      last = "";
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = "";
    let frame = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const { x, y } = light.current;
      const time = still ? 0 : now / 1000;
      // 光も時間も動いていないときは描き直さない
      const key = `${x.toFixed(4)},${y.toFixed(4)},${Math.round(time * 20)}`;
      if (key === last) return;
      last = key;
      renderer.draw(x, y, time);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [light, active]);

  return (
    <div className="holo" aria-hidden="true">
      {unsupported ? (
        <>
          <div className="holo-aurora" />
          <div className="holo-glitter" />
          <div className="holo-glare" />
        </>
      ) : (
        <canvas ref={canvasRef} className="holo-canvas" />
      )}
    </div>
  );
};

/**
 * ホログラムカードの実物感を見せる表示。タップで裏返り、両面のキラ加工が傾きに合わせて流れる。
 * 触っていない間はゆっくり揺らぎ、ポインターや端末の傾き（許可確認が不要な端末のみ）にも反応する。
 * 画面外では動きを止める。
 */
export const HoloFlipCard = ({ front, back, width, height }: HoloFlipCardProps) => {
  const stageRef = useRef<HTMLButtonElement>(null);
  const light = useRef<Light>({ x: 0.5, y: 0.5 });
  const [flipped, setFlipped] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !visible) return;
    const set = (x: number, y: number) => {
      light.current = { x, y };
      el.style.setProperty("--hx", x.toFixed(4));
      el.style.setProperty("--hy", y.toFixed(4));
      el.style.setProperty("--tx", `${((0.5 - y) * TILT_DEG * 2).toFixed(2)}deg`);
      el.style.setProperty("--ty", `${((x - 0.5) * TILT_DEG * 2).toFixed(2)}deg`);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(0.42, 0.4);
      return;
    }

    let frame = 0;
    let pointer: Light | null = null;
    let device: Light | null = null;
    let { x, y } = light.current;
    const tick = (now: number) => {
      const t = now / 1000;
      const target = pointer ??
        device ?? { x: 0.5 + 0.42 * Math.sin(t * 0.9), y: 0.5 + 0.34 * Math.sin(t * 1.5 + 1) };
      const ease = pointer ? 0.22 : 0.07;
      x += (target.x - x) * ease;
      y += (target.y - y) * ease;
      set(x, y);
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      pointer = { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
    };
    const onLeave = () => {
      pointer = null;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      // 手に持った自然な角度（手前に45度ほど）を中心にする
      device = { x: clamp(0.5 + e.gamma / 50), y: clamp(0.5 + (e.beta - 45) / 50) };
    };
    const orientation = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: unknown })
      | undefined;
    const canOrient = Boolean(orientation) && typeof orientation?.requestPermission !== "function";
    const leaveEvents = ["pointerleave", "pointercancel", "pointerup"] as const;
    el.addEventListener("pointermove", onMove);
    leaveEvents.forEach((name) => el.addEventListener(name, onLeave));
    if (canOrient) window.addEventListener("deviceorientation", onOrient);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      leaveEvents.forEach((name) => el.removeEventListener(name, onLeave));
      if (canOrient) window.removeEventListener("deviceorientation", onOrient);
    };
  }, [visible]);

  const faceClass =
    "isolate overflow-hidden rounded-xl bg-gray-200 shadow-md ring-1 ring-black/10 [backface-visibility:hidden]";
  const image = (face: CardFace) => (
    <Image
      src={face.src}
      alt={face.alt}
      width={width}
      height={height}
      sizes="(max-width: 508px) 94vw, 476px"
      className="h-full w-full object-cover"
      draggable={false}
    />
  );

  return (
    <div className="mx-auto w-full max-w-[476px]">
      <button
        ref={stageRef}
        type="button"
        onClick={() => setFlipped((v) => !v)}
        aria-pressed={flipped}
        aria-label={flipped ? "カードの表面を見る" : "カードの裏面を見る"}
        className="block w-full cursor-pointer touch-pan-y rounded-xl [perspective:1400px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-600"
      >
        <div
          className="[transform-style:preserve-3d]"
          style={{ transform: "rotateX(var(--tx, 0deg)) rotateY(var(--ty, 0deg))" }}
        >
          <div
            className="relative transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none"
            style={{ aspectRatio: `${width} / ${height}`, transform: `rotateY(${flipped ? 180 : 0}deg)` }}
          >
            <div className={`absolute inset-0 ${faceClass}`} aria-hidden={flipped}>
              {image(front)}
              <HoloLayer light={light} active={visible && !flipped} />
            </div>
            <div className={`absolute inset-0 [transform:rotateY(180deg)] ${faceClass}`} aria-hidden={!flipped}>
              {image(back)}
              <HoloLayer light={light} active={visible && flipped} />
            </div>
          </div>
        </div>
      </button>
      <p className="mt-5 text-center text-sm font-semibold text-red-600" aria-hidden="true">
        {flipped ? "タップで表面に戻す" : "タップで裏面を見る"}
      </p>
    </div>
  );
};

export default HoloFlipCard;
