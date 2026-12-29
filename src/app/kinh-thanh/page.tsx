import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen } from "lucide-react";
import { BIBLE_BOOKS } from "@/data/bibleBooks";
import { BibleReadingPlanView } from "@/components/bible/BibleReadingPlanView";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  getBibleBookPath,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: "Đọc Kinh Thánh Online 66 Sách & Kế Hoạch 1 Năm",
  description:
    "Đọc Kinh Thánh trọn bộ 66 sách (Cựu Ước & Tân Ước) bản Truyền Thống 1925, Bản Dịch Mới, Song ngữ NIV và theo dõi kế hoạch đọc Kinh Thánh 1 năm miễn phí.",
  keywords: [
    "đọc kinh thánh online",
    "kế hoạch đọc kinh thánh 1 năm",
    "kinh thánh bản truyền thống 1925",
    "kinh thánh song ngữ anh việt",
    "66 sách kinh thánh",
  ],
  alternates: {
    canonical: `${SITE_URL}/kinh-thanh`,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/kinh-thanh`,
    siteName: "Hội Thánh Tin Lành Việt Nam",
    title: "Đọc Kinh Thánh Online 66 Sách & Kế Hoạch 1 Năm",
    description:
      "Đọc trọn bộ 66 sách Kinh Thánh trực tuyến và theo dõi tiến độ đọc Kinh Thánh 1 năm (365 ngày) miễn phí.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

const BIBLE_FAQS = [
  {
    question: "Kế hoạch đọc Kinh Thánh 1 năm gồm bao nhiêu chương mỗi ngày?",
    answer:
      "Lộ trình 365 ngày phân bổ khoảng 3 đến 4 chương mỗi ngày kết hợp Cựu Ước và Tân Ước, giúp bạn đọc trọn vẹn toàn bộ 1.189 chương của 66 sách Kinh Thánh trong đúng một năm.",
  },
  {
    question: "Tôi có thể đọc Kinh Thánh song ngữ Anh - Việt trên điện thoại không?",
    answer:
      "Có. Bạn có thể chọn đọc Bản Truyền Thống 1925, Bản Dịch Mới hoặc bật chế độ Song ngữ NIV ngay trên từng chương đọc mà không cần cài thêm ứng dụng.",
  },
];

export default function BibleReadingPlanPage() {
  const otBooks = BIBLE_BOOKS.filter((b) => b.testament === "OT");
  const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === "NT");

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Kinh Thánh & Kế Hoạch Đọc", url: "/kinh-thanh" },
  ]);
  const jsonLdFaq = buildFaqJsonLd(BIBLE_FAQS);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />

      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Trang Chủ"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-gold-400 shrink-0" />
            <h1 className="font-serif text-sm sm:text-base font-bold text-sanctuary-100 truncate">
              Đọc Kinh Thánh Online &amp; Kế Hoạch 1 Năm
            </h1>
          </div>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-8">
        <BibleReadingPlanView />

        {/* SSR Directory of All 66 Bible Books for Direct Reading & SEO Indexing */}
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-6 shadow-xl">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider font-serif font-bold text-gold-400">
              Tra Cứu Nhanh Toàn Bộ Kinh Thánh
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-sanctuary-100">
              Mục Lục 66 Sách Kinh Thánh Trực Tuyến
            </h2>
            <p className="text-xs text-sanctuary-400">
              Bấm vào bất kỳ sách nào bên dưới để đọc đầy đủ từng chương bằng Bản Truyền
              Thống 1925, Bản Dịch Mới hoặc Song ngữ Anh-Việt NIV.
            </p>
          </div>

          {/* 39 Old Testament Books */}
          <div className="space-y-2.5">
            <h3 className="font-serif text-sm font-bold text-gold-400 border-b border-white/[0.06] pb-1.5">
              Cựu Ước ({otBooks.length} sách)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {otBooks.map((book) => (
                <Link
                  key={book.id}
                  href={getBibleBookPath(book)}
                  className="px-3 py-2 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.06] hover:border-gold-400/40 transition-colors flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-serif font-medium text-sanctuary-100 truncate">
                    {book.name}
                  </span>
                  <span className="text-[10px] font-mono text-sanctuary-500 shrink-0">
                    {book.totalChapters}c
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* 27 New Testament Books */}
          <div className="space-y-2.5">
            <h3 className="font-serif text-sm font-bold text-gold-400 border-b border-white/[0.06] pb-1.5">
              Tân Ước ({ntBooks.length} sách)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {ntBooks.map((book) => (
                <Link
                  key={book.id}
                  href={getBibleBookPath(book)}
                  className="px-3 py-2 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.06] hover:border-gold-400/40 transition-colors flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-serif font-medium text-sanctuary-100 truncate">
                    {book.name}
                  </span>
                  <span className="text-[10px] font-mono text-sanctuary-500 shrink-0">
                    {book.totalChapters}c
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Bible Translation Attribution Notice */}
        <footer className="p-4 rounded-xl bg-sanctuary-950 border border-white/[0.06] text-[11px] text-sanctuary-400 leading-relaxed">
          <strong className="text-sanctuary-200">Nguồn bản dịch Kinh Thánh:</strong> Hỗ trợ
          Bản Truyền Thống 1925 (Cadman), Bản Dịch Mới và Song ngữ Anh-Việt (NIV) phục vụ
          đọc và học Lời Chúa cá nhân, phi thương mại. Xem thêm{" "}
          <Link href="/gioi-thieu#ban-quyen" className="text-gold-400 hover:underline">
            Thông tin ghi nguồn &amp; Bản quyền
          </Link>
          .
        </footer>
      </main>
    </div>
  );
}
