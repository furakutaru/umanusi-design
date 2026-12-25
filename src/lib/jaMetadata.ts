import type { Metadata } from "next";
import { SITE_URL } from "@/data/en/catalog";

interface JaMetadataInput {
  title: string;
  description: string;
  /** "/" から始まるパス */
  path: string;
  /** true のときタイトルテンプレートを使わずそのまま出す */
  absoluteTitle?: boolean;
  /** 共有時に出す画像。"/" から始まるパス。未指定なら共通のOGP画像 */
  image?: string;
}

// 日本語ページ用のメタデータ。alternates / openGraph は親とマージされず置き換えになるため、
// 毎回フルセットを返す。canonical はレイアウトに置くと全ページがトップを指すので、必ずページ側で指定する。
export function jaMetadata({ title, description, path, absoluteTitle, image }: JaMetadataInput): Metadata {
  const shareImage = `${SITE_URL}${image ?? "/ogp.png"}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // twitter はレイアウト側の指定とマージされず置き換わるため、画像を変えるときは card も含めて返す
    twitter: {
      card: "summary_large_image",
      site: "@furakutaru",
      title: absoluteTitle ? title : `${title} | UMANUSI Design`,
      description,
      images: [shareImage],
    },
    openGraph: {
      title: absoluteTitle ? title : `${title} | UMANUSI Design`,
      description,
      url: `${SITE_URL}${path}`,
      type: "website",
      siteName: "UMANUSI Design",
      locale: "ja_JP",
      images: [image ? { url: shareImage, alt: title } : { url: shareImage, width: 1200, height: 630, alt: "UMANUSI Design" }],
    },
  };
}
