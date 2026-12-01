import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen } from "lucide-react";
import { BibleReadingPlanView } from "@/components/bible/BibleReadingPlanView";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export const metadata: Metadata = {
  title: "Kế Hoạch Đọc Kinh Thánh Hằng Ngày & 1 Năm",
  description:
    "Kế hoạch đọc Kinh Thánh trọn bộ 1 năm (365 ngày), Tân Ước 90 ngày và 4 Sách Phúc Âm 30 ngày. Đánh dấu đã đọc và đọc trực tiếp bản Truyền Thống 1925 & Song ngữ.",
};

export default function BibleReadingPlanPage() {
  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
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
              Kế Hoạch Đọc Kinh Thánh — Hội Thánh Tin Lành Việt Nam
            </h1>
          </div>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6">
        <BibleReadingPlanView />
      </main>
    </div>
  );
}
