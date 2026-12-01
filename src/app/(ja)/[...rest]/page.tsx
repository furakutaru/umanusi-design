import { notFound } from "next/navigation";

// ルートレイアウトが (ja) / (en) に分かれているため、未知のURLをここで受けて
// 日本語レイアウト付きの 404 を返す。
export default function CatchAllNotFound() {
  notFound();
}
