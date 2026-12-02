import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "お支払いをキャンセルしました",
  description: "お支払いはキャンセルされました。請求は発生していません。",
  robots: "noindex, follow",
};

export default function OrderCancelPage() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[640px] px-4 text-center">
        <p className="text-xs font-bold tracking-wider text-gray-500">キャンセル</p>
        <h1 className="mt-3 text-2xl font-bold text-gray-900 md:text-3xl">請求は発生していません</h1>
        <p className="mt-6 text-sm leading-7 text-gray-700">
          お支払いの手続き前にキャンセルされました。準備ができましたら、あらためてお選びください。
        </p>
        <Link href="/items" className="mt-10 inline-block rounded-md bg-gray-900 px-6 py-3 text-sm font-bold text-white">
          商品一覧へ戻る
        </Link>
      </div>
    </main>
  );
}
