import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock, Guitar, Music2, Tag, User } from "lucide-react";
import { getAllPublishedHymns, getHymnById } from "@/lib/hymnsServer";
import { HymnDetailClient } from "@/components/hymns/HymnDetailClient";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  getHymnPath,
  truncateSeoText,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const song = await getHymnById(params.id);
  if (!song) {
    return {
      title: "Không Tìm Thấy Bài Thánh Ca",
      robots: { index: false, follow: false },
    };
  }

  const prefix = song.number ? `Thánh Ca ${song.number}: ` : "";
  const title = truncateSeoText(`${prefix}${song.title} — Lời & Hợp Âm`, 60);
  const firstLines = song.stanzas[0]?.lines.slice(0, 2).join(" ") || "";
  const description = truncateSeoText(
    `Lời bài hát và hợp âm ${prefix}${song.title}${
      song.originalTitle ? ` (${song.originalTitle})` : ""
    } — Tone ${song.defaultKey}, nhịp ${song.timeSignature}. "${firstLines}"`,
    160
  );
  const canonicalUrl = `${SITE_URL}${getHymnPath(song.id)}`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      song.title,
      `lời bài hát ${song.title}`,
      `hợp âm ${song.title}`,
      ...(song.number ? [`thánh ca ${song.number}`, `tc ${song.number}`] : []),
      ...(song.originalTitle ? [song.originalTitle] : []),
      "thánh ca tin lành",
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

export default async function HymnDetailPage({ params }: PageProps) {
  const [song, allSongs] = await Promise.all([
    getHymnById(params.id),
    getAllPublishedHymns(),
  ]);
  if (!song) {
    notFound();
  }

  const relatedSongs = allSongs.filter((s) => s.id !== song.id).slice(0, 6);
  const fullLyricsText = song.stanzas
    .map((st) => st.lines.join("\n"))
    .join("\n\n");

  const jsonLdMusic = {
    "@context": "https://schema.org",
    "@type": "MusicComposition",
    name: song.number ? `Thánh Ca ${song.number}: ${song.title}` : song.title,
    alternateName: song.originalTitle || undefined,
    composer: {
      "@type": "Person",
      name: song.author,
    },
    musicalKey: song.defaultKey,
    inLanguage: "vi-VN",
    genre: song.categoryName,
    url: `${SITE_URL}${getHymnPath(song.id)}`,
    lyrics: {
      "@type": "CreativeWork",
      text: fullLyricsText,
    },
  };

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Thánh Ca & Hợp Âm", url: "/thanh-ca" },
    { name: song.title, url: getHymnPath(song.id) },
  ]);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdMusic) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/thanh-ca"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Thư Viện Thánh Ca"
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
            <Link href="/thanh-ca" className="hover:text-gold-400 hover:underline">
              Thánh Ca
            </Link>
            <span>/</span>
            <span className="text-sanctuary-100 font-medium truncate">
              {song.title}
            </span>
          </nav>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Song Header Card */}
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-gold-400/25 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full text-xs font-serif font-semibold bg-gold-400/15 text-gold-400 border border-gold-400/35">
              {song.number ? `Thánh Ca #${song.number}` : song.categoryName}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs bg-sanctuary-900 text-sanctuary-300 border border-white/[0.08]">
              {song.theme}
            </span>
          </div>

          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100 leading-tight">
              {song.title}
            </h1>
            {song.originalTitle && (
              <p className="text-sm italic text-sanctuary-400 mt-1 font-serif">
                Tên tiếng Anh: {song.originalTitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sanctuary-400 pt-2 border-t border-white/[0.06]">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-gold-400" />
              <span>Tác giả: {song.author}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Guitar className="w-3.5 h-3.5 text-gold-400" />
              <span>Tone gốc: {song.defaultKey}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold-400" />
              <span>
                Nhịp {song.timeSignature} • {song.tempo}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-gold-400" />
              <span>{song.categoryName}</span>
            </span>
          </div>
        </section>

        {/* Interactive Lyrics & Chord Transposer */}
        <HymnDetailClient song={song} />

        {/* Related Hymns */}
        <section className="space-y-3 pt-2">
          <h2 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100 flex items-center gap-2">
            <Music2 className="w-4 h-4 text-gold-400" />
            <span>Các Bài Thánh Ca &amp; Hợp Âm Khác</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedSongs.map((rs) => (
              <Link
                key={rs.id}
                href={getHymnPath(rs.id)}
                className="p-3.5 rounded-xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 transition-colors space-y-1"
              >
                <span className="text-[11px] font-serif text-gold-400 font-semibold">
                  {rs.number ? `TC #${rs.number}` : rs.categoryName} • Tone {rs.defaultKey}
                </span>
                <p className="font-serif text-sm font-bold text-sanctuary-100 line-clamp-1">
                  {rs.title}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Attribution & Copyright Notice */}
        <footer className="p-4 rounded-xl bg-sanctuary-950 border border-white/[0.06] text-[11px] text-sanctuary-400 leading-relaxed">
          <strong className="text-sanctuary-200">Ghi nguồn &amp; Bản quyền:</strong> Tác
          giả: {song.author}
          {song.originalTitle ? ` • Nguyên tác: ${song.originalTitle}` : ""}. Nội dung lời
          bài hát và hợp âm được chia sẻ nhằm phục vụ tập hát và thờ phượng phi thương mại
          tại Hội Thánh. Nếu cần cập nhật ghi nguồn hoặc yêu cầu gỡ bỏ bản quyền, vui lòng
          xem{" "}
          <Link href="/gioi-thieu#ban-quyen" className="text-gold-400 hover:underline">
            Chính sách Bản quyền
          </Link>
          .
        </footer>
      </main>
    </div>
  );
}
