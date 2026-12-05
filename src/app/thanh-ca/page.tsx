import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, Compass, Music2 } from "lucide-react";
import { getAllPublishedHymns } from "@/lib/hymnsServer";
import { HymnsDirectoryClient } from "@/components/hymns/HymnsDirectoryClient";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { SITE_URL, buildBreadcrumbJsonLd, getHymnPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thánh Ca Tin Lành & Hợp Âm Đàn — Lời Bài Hát Chuẩn",
  description:
    "Thư viện Thánh Ca Tin Lành truyền thống và ca khúc ngợi khen tôn vinh Chúa kèm lời đầy đủ, hợp âm guitar/piano và công cụ dịch tone miễn phí cho ban hát thờ phượng.",
  keywords: [
    "thánh ca tin lành",
    "hợp âm thánh ca",
    "lời bài hát thánh ca",
    "nhạc tôn vinh chúa hợp âm",
    "thánh ca truyền thống",
    "ban hát thờ phượng",
  ],
  alternates: {
    canonical: `${SITE_URL}/thanh-ca`,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/thanh-ca`,
    siteName: "Hội Thánh Tin Lành Việt Nam",
    title: "Thánh Ca Tin Lành & Hợp Âm Đàn — Lời Bài Hát Chuẩn",
    description:
      "Tra cứu lời bài hát Thánh Ca Tin Lành, hợp âm guitar/piano và đổi tone trực tiếp cho giờ thờ phượng.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

export default async function HymnsLibraryPage() {
  const songs = await getAllPublishedHymns();

  const jsonLdCollection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Thư Viện Thánh Ca Tin Lành & Hợp Âm",
    url: `${SITE_URL}/thanh-ca`,
    description:
      "Danh sách các bài Thánh Ca truyền thống và ngợi khen tôn vinh Chúa kèm lời và hợp âm.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: songs.map((song, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: song.number ? `Thánh Ca ${song.number}: ${song.title}` : song.title,
        url: `${SITE_URL}${getHymnPath(song.id)}`,
      })),
    },
  };

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Thánh Ca & Hợp Âm", url: "/thanh-ca" },
  ]);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdCollection) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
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
            <Music2 className="w-4 h-4 text-gold-400 shrink-0" />
            <span className="font-serif text-sm sm:text-base font-bold text-sanctuary-100 truncate">
              Thánh Ca &amp; Hợp Âm — Hội Thánh Tin Lành Việt Nam
            </span>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-gold-400/25 space-y-2 shadow-lg">
          <p className="text-[11px] uppercase tracking-wider font-serif font-bold text-gold-400">
            Thư Viện Tôn Vinh Chúa • Miễn Phí
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100">
            Thánh Ca Tin Lành &amp; Hợp Âm Đàn ({songs.length} Bài Tiêu Biểu)
          </h1>
          <p className="text-xs sm:text-sm text-sanctuary-300 max-w-3xl leading-relaxed">
            Tuyển tập lời bài hát Thánh Ca truyền thống và ca khúc thờ phượng hiện đại
            kèm hợp âm guitar/piano, nhịp điệu và công cụ dịch tone tức thì cho ban hát
            và tín hữu thờ phượng tại gia.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 text-xs">
            <Link
              href="/kinh-thanh"
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-400" />
              <span>Kế Hoạch Đọc Kinh Thánh</span>
            </Link>
            <Link
              href="/ban-do"
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-gold-400" />
              <span>Tìm Hội Thánh Gần Tôi</span>
            </Link>
          </div>
        </section>

        <HymnsDirectoryClient songs={songs} />
      </main>
    </div>
  );
}
