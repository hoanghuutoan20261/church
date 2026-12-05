import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Church, Compass, Music2 } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-sanctuary-950 text-sanctuary-100 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-16 h-16 rounded-full bg-sanctuary-850 border border-gold-400/35 flex items-center justify-center text-gold-400 mb-5 shadow-candle">
        <Church className="w-8 h-8" />
      </div>

      <span className="text-[11px] uppercase tracking-widest text-gold-400 font-serif font-semibold mb-2">
        404 • Không Tìm Thấy Trang
      </span>

      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100 max-w-md leading-tight mb-3">
        Trang Quý Vị Đang Tìm Hiện Không Tồn Tại
      </h1>

      <p className="text-xs sm:text-sm text-sanctuary-300 max-w-md leading-relaxed mb-6">
        Liên kết có thể đã thay đổi hoặc Hội Thánh chưa được đăng ký. Quý vị có thể
        quay về Trang Chủ hoặc khám phá các chuyên mục bên dưới.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-sanctuary-950 font-serif font-bold text-xs sm:text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Trang Chủ</span>
        </Link>
        <Link
          href="/ban-do"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border border-white/10 font-serif text-xs sm:text-sm transition-colors"
        >
          <Compass className="w-4 h-4 text-gold-400" />
          <span>Bản Đồ Hội Thánh</span>
        </Link>
        <Link
          href="/kinh-thanh"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border border-white/10 font-serif text-xs sm:text-sm transition-colors"
        >
          <BookOpen className="w-4 h-4 text-gold-400" />
          <span>Đọc Kinh Thánh</span>
        </Link>
        <Link
          href="/thanh-ca"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border border-white/10 font-serif text-xs sm:text-sm transition-colors"
        >
          <Music2 className="w-4 h-4 text-gold-400" />
          <span>Thánh Ca & Hợp Âm</span>
        </Link>
      </div>
    </div>
  );
}
