import type { Metadata } from "next";
import { jaMetadata } from "@/lib/jaMetadata";

export const metadata: Metadata = jaMetadata({
  title: "まずは相談してみる",
  description: "UMANUSI Designへの軽い相談フォームです。お名前は任意、1分程度で送信できます。",
  path: "/contact/consult",
});

export default function ConsultLayout({ children }: { children: React.ReactNode }) {
  return children;
}
