import type { Metadata } from "next";
import { SITE_URL } from "@/data/en/catalog";

interface JaMetadataInput {
  title: string;
  description: string;
  /** "/" から始まるパス */
  path: string;
  /** true のときタイトルテンプレートを使わずそのまま出す */
  absoluteTitle?: boolean;
}

// 日本語ページ用のメタデータ。alternates / openGraph は親とマージされず置き換えになるため、
// 毎回フルセットを返す。canonical はレイアウトに置くと全ページがトップを指すので、必ずページ側で指定する。
export function jaMetadata({ title, description, path, absoluteTitle }: JaMetadataInput): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: absoluteTitle ? title : `${title} | UMANUSI Design`,
      description,
      url: `${SITE_URL}${path}`,
      type: "website",
      siteName: "UMANUSI Design",
      locale: "ja_JP",
      images: [{ url: `${SITE_URL}/ogp.png`, width: 1200, height: 630, alt: "UMANUSI Design" }],
    },
  };
}
