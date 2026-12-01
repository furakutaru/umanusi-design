import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900">ページが見つかりません</h1>
        <p className="mt-4 text-sm leading-7 text-gray-700">
          お探しのページは移動または削除された可能性があります。
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-red-600 px-8 py-3 text-sm font-bold text-white transition-all duration-200 ease-out hover:scale-105"
        >
          トップページへ戻る
        </Link>
      </div>
    </main>
  );
}
