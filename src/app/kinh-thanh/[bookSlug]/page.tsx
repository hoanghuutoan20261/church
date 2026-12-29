import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Music2 } from "lucide-react";
import { BIBLE_BOOKS } from "@/data/bibleBooks";
import {
  BOOK_CATEGORY_LABELS,
  FEATURED_CHAPTER_BY_BOOK,
  getServerBibleChapter,
} from "@/lib/bibleServer";
import { BibleBookReaderClient } from "@/components/bible/BibleBookReaderClient";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  findBibleBookBySlug,
  getBibleBookPath,
  truncateSeoText,
} from "@/lib/seo";

export const revalidate = 86400;

interface PageProps {
  params: {
    bookSlug: string;
  };
  searchParams?: {
    chuong?: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const book = findBibleBookBySlug(params.bookSlug);
  if (!book) {
    return {
      title: "Không Tìm Thấy Sách Kinh Thánh",
      robots: { index: false, follow: false },
    };
  }

  const testamentLabel = book.testament === "OT" ? "Cựu Ước" : "Tân Ước";
  const categoryLabel = BOOK_CATEGORY_LABELS[book.category];
  const canonicalUrl = `${SITE_URL}${getBibleBookPath(book)}`;
  const title = truncateSeoText(
    `Kinh Thánh ${book.name} (${book.englishName}) — Đọc Online`,
    60
  );
  const description = truncateSeoText(
    `Đọc trọn bộ sách ${book.name} (${book.totalChapters} chương, ${testamentLabel} — ${categoryLabel}) bản Truyền Thống 1925, Bản Dịch Mới và song ngữ Anh-Việt NIV miễn phí.`,
    160
  );

  return {
    title: { absolute: title },
    description,
    keywords: [
      `kinh thánh ${book.name}`,
      `sách ${book.name}`,
      `đọc ${book.name} online`,
      `${book.name} bản truyền thống`,
      book.englishName,
      "đọc kinh thánh online",
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: canonicalUrl,
      siteName: "Hội Thánh Tin Lành Việt Nam",
      title,
      description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}

export default async function BibleBookPage({ params, searchParams }: PageProps) {
  const book = findBibleBookBySlug(params.bookSlug);
  if (!book) {
    notFound();
  }

  const parsedChapter = searchParams?.chuong
    ? parseInt(searchParams.chuong, 10)
    : NaN;
  const defaultChapter =
    !Number.isNaN(parsedChapter) && parsedChapter >= 1 && parsedChapter <= book.totalChapters
      ? parsedChapter
      : FEATURED_CHAPTER_BY_BOOK[book.id] || 1;

  const initialVerses = await getServerBibleChapter(book, defaultChapter, "BTT");

  const bookIndex = BIBLE_BOOKS.findIndex((b) => b.id === book.id);
  const prevBook = bookIndex > 0 ? BIBLE_BOOKS[bookIndex - 1] : null;
  const nextBook =
    bookIndex >= 0 && bookIndex < BIBLE_BOOKS.length - 1
      ? BIBLE_BOOKS[bookIndex + 1]
      : null;

  const testamentLabel = book.testament === "OT" ? "Cựu Ước" : "Tân Ước";
  const categoryLabel = BOOK_CATEGORY_LABELS[book.category];
  const canonicalUrl = `${SITE_URL}${getBibleBookPath(book)}`;

  const jsonLdBook = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: `Kinh Thánh — Sách ${book.name}`,
    alternateName: book.englishName,
    inLanguage: "vi-VN",
    numberOfPages: book.totalChapters,
    genre: `${testamentLabel} - ${categoryLabel}`,
    url: canonicalUrl,
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: "Hội Thánh Tin Lành Việt Nam",
    },
  };

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Kinh Thánh Trực Tuyến", url: "/kinh-thanh" },
    { name: `Sách ${book.name}`, url: getBibleBookPath(book) },
  ]);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBook) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/kinh-thanh"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Kinh Thánh & Kế Hoạch Đọc"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-sanctuary-400 flex items-center gap-1.5 truncate"
          >
            <Link href="/" className="hover:text-gold-400 hover:underline">
              Trang Chủ
            </Link>
            <span>/</span>
            <Link href="/kinh-thanh" className="hover:text-gold-400 hover:underline">
              Kinh Thánh
            </Link>
            <span>/</span>
            <span className="text-sanctuary-100 font-medium truncate">
              {book.name}
            </span>
          </nav>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Book Intro Header */}
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-gold-400/25 space-y-2.5 shadow-lg">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-gold-400/15 text-gold-400 border border-gold-400/35 font-serif font-semibold">
              {testamentLabel} • Sách #{book.bookNumber}/66
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-sanctuary-900 text-sanctuary-300 border border-white/[0.08]">
              {categoryLabel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-sanctuary-900 text-sanctuary-300 border border-white/[0.08]">
              {book.totalChapters} chương
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100">
            Kinh Thánh Sách {book.name}{" "}
            <span className="text-sanctuary-400 font-normal text-lg sm:text-xl">
              ({book.englishName})
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-sanctuary-300 leading-relaxed">
            Đọc trọn bộ {book.totalChapters} chương sách <strong>{book.name}</strong>{" "}
            thuộc {testamentLabel} ({categoryLabel}) bằng Bản Truyền Thống 1925, Bản
            Dịch Mới hoặc song ngữ Anh-Việt NIV.
          </p>
        </section>

        {/* Interactive Reader with SSR Initial Chapter */}
        <BibleBookReaderClient
          book={book}
          initialChapter={defaultChapter}
          initialVerses={initialVerses}
        />

        {/* Prev / Next Book Navigation */}
        <nav
          aria-label="Chuyển sách Kinh Thánh"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {prevBook ? (
            <Link
              href={getBibleBookPath(prevBook)}
              className="p-4 rounded-xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 transition-colors flex items-center gap-3"
            >
              <ChevronLeft className="w-5 h-5 text-gold-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[11px] text-sanctuary-400 block">
                  Sách trước
                </span>
                <span className="font-serif font-bold text-sm text-sanctuary-100 truncate block">
                  {prevBook.name} ({prevBook.totalChapters} chương)
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextBook && (
            <Link
              href={getBibleBookPath(nextBook)}
              className="p-4 rounded-xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 transition-colors flex items-center justify-end gap-3 text-right"
            >
              <div className="min-w-0">
                <span className="text-[11px] text-sanctuary-400 block">
                  Sách tiếp theo
                </span>
                <span className="font-serif font-bold text-sm text-sanctuary-100 truncate block">
                  {nextBook.name} ({nextBook.totalChapters} chương)
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-gold-400 shrink-0" />
            </Link>
          )}
        </nav>

        {/* Cross-links & Attribution */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-sanctuary-950 border border-white/[0.08] text-xs">
          <Link
            href="/kinh-thanh"
            className="inline-flex items-center gap-1.5 text-gold-400 hover:underline font-serif font-semibold"
          >
            <BookOpen className="w-4 h-4" />
            <span>Mở Kế Hoạch Đọc Kinh Thánh 1 Năm &amp; 66 Sách</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/gioi-thieu#ban-quyen"
              className="text-sanctuary-400 hover:text-gold-400 hover:underline"
            >
              Nguồn bản dịch
            </Link>
            <Link
              href="/thanh-ca"
              className="inline-flex items-center gap-1.5 text-sanctuary-300 hover:text-gold-400 font-serif"
            >
              <Music2 className="w-4 h-4 text-gold-400" />
              <span>Thư Viện Thánh Ca &amp; Hợp Âm →</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
