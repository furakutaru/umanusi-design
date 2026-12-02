import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "お支払いが完了しました",
  description: "ご注文ありがとうございます。",
  robots: "noindex, follow",
};

export default function OrderSuccessPage() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[640px] px-4 text-center">
        <p className="text-xs font-bold tracking-wider text-red-600">お支払い完了</p>
        <h1 className="mt-3 text-2xl font-bold text-gray-900 md:text-3xl">ご注文ありがとうございます</h1>
        <p className="mt-6 text-sm leading-7 text-gray-700">
          お支払いを確認しました。Stripe から領収メールをお送りします。
        </p>
        <p className="mt-3 text-sm leading-7 text-gray-700">
          ご注文内容の確認のため、あらためてメールでご連絡します。デジタルプルーフのご承認前に制作を始めることはありません。
        </p>
        <Link href="/" className="mt-10 inline-block rounded-md bg-gray-900 px-6 py-3 text-sm font-bold text-white">
          トップへ戻る
        </Link>
      </div>
    </main>
  );
}
