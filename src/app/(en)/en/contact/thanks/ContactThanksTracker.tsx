"use client";
import { useEffect } from "react";
import { sendEvent } from "@/lib/analytics";

// 完了ページを開いたとき（= 送信が成功したとき）に、GA のイベントを 1 回だけ送る。
export default function ContactThanksTracker() {
  useEffect(() => {
    sendEvent("form_submission_complete", { event_category: "engagement", event_label: "en_inquiry" });
  }, []);
  return null;
}
