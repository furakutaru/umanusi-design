import type { Metadata } from "next";
import { jaMetadata } from "@/lib/jaMetadata";

export const metadata: Metadata = jaMetadata({
  title: "制作を依頼する",
  description: "UMANUSI Designへの制作依頼フォームです。ご希望のアイテムや納期などをお伺いします。",
  path: "/contact/order",
});

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
