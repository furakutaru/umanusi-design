import type { Metadata } from "next";
import { SITE_URL } from "@/data/en/catalog";

interface EnMetadataInput {
  title: string;
  description: string;
  /** "/en" から始まるパス */
  path: string;
  /** true のときタイトルテンプレートを使わずそのまま出す */
  absoluteTitle?: boolean;
  index?: boolean;
}

// 英語ページ用のメタデータ。alternates / openGraph は親から引き継がれず
// 置き換えになるため、毎回フルセットを返す。
export function enMetadata({ title, description, path, absoluteTitle, index = true }: EnMetadataInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const fullTitle = absoluteTitle ? title : `${title} | UMANUSI Design`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    robots: index ? "index, follow" : "noindex, follow",
    alternates: {
      canonical: path,
      languages: { en: path },
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type: "website",
      siteName: "UMANUSI Design",
      locale: "en_US",
      images: [
        {
          url: `${SITE_URL}/ogp.png`,
          width: 1200,
          height: 630,
          alt: "UMANUSI Design",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@furakutaru",
    },
  };
}
