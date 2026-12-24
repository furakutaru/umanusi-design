'use client';
import React from "react";
import { LINE_URL } from "../data/contact";
import { sendEvent } from "../lib/analytics";

interface LinePhotoNoteProps {
  location: string;
  className?: string;
  // フォーム送信後など、どなたの写真か分かるように名前を添えてもらう場合の一言
  suffix?: string;
}

// フォームには画像を添付できないため、写真の送り先として公式LINEを案内する
export const LinePhotoNote = ({ location, className = "", suffix = "" }: LinePhotoNoteProps) => (
  <p className={className}>
    写真は
    <a
      href={LINE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => sendEvent("line_click", { location })}
      className="mx-1 font-semibold text-red-600 underline underline-offset-4"
    >
      公式LINE
    </a>
    から送れます。{suffix}
  </p>
);

export default LinePhotoNote;
