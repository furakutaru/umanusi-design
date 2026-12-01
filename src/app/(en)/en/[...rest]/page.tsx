import { notFound } from "next/navigation";

// /en 配下の未知のURLを受け、英語レイアウト付きの 404 を返す。
export default function EnCatchAllNotFound() {
  notFound();
}
