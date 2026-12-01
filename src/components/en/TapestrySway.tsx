'use client';
import React, { useEffect, useRef } from "react";

interface TapestrySwayProps {
  children: React.ReactNode;
  className?: string;
}

const MAX_ANGLE_DEG = 2.4;
const STIFFNESS = 0.045;
const DAMPING = 0.9;
const MAX_VELOCITY = 0.35;

// スクロールの勢いで「竿から吊るされた布」がわずかに揺れる。
// このサイトは body がスクロールコンテナで window の scroll が発火しないため、
// 画面内にある間だけ requestAnimationFrame で自分の位置の変化を見て速度を得る。
export const TapestrySway = ({ children, className = "" }: TapestrySwayProps) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const clothRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const cloth = clothRef.current;
    if (!outer || !cloth) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame: number | null = null;
    let lastTop = outer.getBoundingClientRect().top;
    let angle = 0;
    let velocity = 0;

    const tick = () => {
      const top = outer.getBoundingClientRect().top;
      const scrollDelta = top - lastTop;
      lastTop = top;

      // スクロールの勢いを布への「風」として加える
      velocity += Math.max(-1.2, Math.min(1.2, scrollDelta * 0.012));
      // ばねで垂直に戻す
      velocity += -angle * STIFFNESS;
      velocity *= DAMPING;
      // 速いスクロールで勢いが溜まり続けないよう、速度にも上限を設ける
      velocity = Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, velocity));
      angle = Math.max(-MAX_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, angle + velocity));

      cloth.style.transform = `rotate(${angle.toFixed(3)}deg) skewX(${(-angle * 0.6).toFixed(3)}deg)`;
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && frame === null) {
        lastTop = outer.getBoundingClientRect().top;
        frame = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
        cloth.style.transform = "";
      }
    });
    observer.observe(outer);

    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={outerRef} className={className}>
      {/* 竿 */}
      <div aria-hidden="true" className="relative z-10 mx-auto h-2 w-[108%] -ml-[4%] rounded-full bg-neutral-800 shadow" />
      <div ref={clothRef} className="origin-top will-change-transform shadow-xl">
        {children}
      </div>
    </div>
  );
};

export default TapestrySway;
