"use client";

import React, { useState } from "react";
import { BibleBook } from "@/data/bibleBooks";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Languages,
} from "lucide-react";

interface VerseItem {
  verse: number;
  text: string;
  secondaryText?: string;
}

interface BibleBookReaderClientProps {
  book: BibleBook;
  initialChapter: number;
  initialVerses: VerseItem[];
}

export const BibleBookReaderClient: React.FC<BibleBookReaderClientProps> = ({
  book,
  initialChapter,
  initialVerses,
}) => {
  const [chapter, setChapter] = useState<number>(initialChapter);
  const [version, setVersion] = useState<"BTT" | "BDM">("BTT");
  const [bilingual, setBilingual] = useState<boolean>(false);
  const [verses, setVerses] = useState<VerseItem[]>(initialVerses);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const loadChapter = async (
    nextChapter: number,
    nextVersion: "BTT" | "BDM",
    nextBilingual: boolean
  ) => {
    const clamped = Math.min(Math.max(1, nextChapter), book.totalChapters);
    setChapter(clamped);
    setVersion(nextVersion);
    setBilingual(nextBilingual);
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        book: book.id,
        chapter: String(clamped),
        version: nextVersion,
        ...(nextBilingual ? { bilingual: "true", secondaryVersion: "NIV" } : {}),
      });
      const res = await fetch(`/api/bible?${qs.toString()}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.verses)) {
        setVerses(json.verses);
      }
    } catch {
      // Keep previous verses on network error
    } finally {
      setLoading(false);
    }
  };

  const handleCopyChapter = () => {
    const header = `${book.name} — Chương ${chapter} (${
      version === "BTT" ? "Bản Truyền Thống 1925" : "Bản Dịch Mới"
    })\n\n`;
    const body = verses.map((v) => `${v.verse}. ${v.text}`).join("\n");
    navigator.clipboard?.writeText(header + body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Chapter Selector & Version Toolbar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={chapter <= 1 || loading}
              onClick={() => loadChapter(chapter - 1, version, bilingual)}
              className="p-2 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 disabled:opacity-40 cursor-pointer"
              title="Chương trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-sanctuary-900 border border-gold-400/35 text-xs sm:text-sm font-serif font-bold text-gold-400">
              {book.name} — Chương {chapter} / {book.totalChapters}
            </div>
            <button
              type="button"
              disabled={chapter >= book.totalChapters || loading}
              onClick={() => loadChapter(chapter + 1, version, bilingual)}
              className="p-2 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 disabled:opacity-40 cursor-pointer"
              title="Chương tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-white/10 overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => loadChapter(chapter, "BTT", bilingual)}
                className={`px-3 py-1.5 cursor-pointer transition-colors ${
                  version === "BTT"
                    ? "bg-gold-400 text-stone-950 font-bold"
                    : "bg-sanctuary-900 text-sanctuary-300 hover:text-sanctuary-100"
                }`}
              >
                BTT 1925
              </button>
              <button
                type="button"
                onClick={() => loadChapter(chapter, "BDM", bilingual)}
                className={`px-3 py-1.5 cursor-pointer transition-colors ${
                  version === "BDM"
                    ? "bg-gold-400 text-stone-950 font-bold"
                    : "bg-sanctuary-900 text-sanctuary-300 hover:text-sanctuary-100"
                }`}
              >
                Bản Dịch Mới
              </button>
            </div>

            <button
              type="button"
              onClick={() => loadChapter(chapter, version, !bilingual)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                bilingual
                  ? "bg-gold-400/15 text-gold-400 border-gold-400/45"
                  : "bg-sanctuary-900 text-sanctuary-300 border-white/10"
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Song ngữ NIV</span>
            </button>

            <button
              type="button"
              onClick={handleCopyChapter}
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-xs text-sanctuary-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-gold-400" />
                  <span>Chép chương</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* All Chapters Quick Grid */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-serif font-semibold text-sanctuary-400">
            Chọn nhanh chương ({book.totalChapters} chương):
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
            {Array.from({ length: book.totalChapters }, (_, i) => i + 1).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => loadChapter(ch, version, bilingual)}
                className={`w-9 h-8 rounded-lg text-xs font-mono transition-colors border cursor-pointer ${
                  ch === chapter
                    ? "bg-gold-400 text-stone-950 font-bold border-gold-300"
                    : "bg-sanctuary-900 hover:bg-sanctuary-850 text-sanctuary-300 border-white/[0.08]"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scripture Content */}
      <article className="p-5 sm:p-7 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-4 shadow-xl">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-sanctuary-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-gold-400 shrink-0" />
            <span>
              {book.name} {chapter}
            </span>
          </h2>
          <span className="text-xs text-sanctuary-400">
            {loading
              ? "Đang tải..."
              : version === "BTT"
              ? "Bản Truyền Thống 1925"
              : "Bản Dịch Mới"}
          </span>
        </div>

        <div className={`space-y-3 ${loading ? "opacity-60" : ""}`}>
          {verses.map((v) => (
            <div key={v.verse} className="space-y-1">
              <p className="font-serif text-sm sm:text-base text-sanctuary-100 leading-relaxed">
                <sup className="font-sans text-[11px] font-bold text-gold-400 mr-1.5">
                  {v.verse}
                </sup>
                {v.text}
              </p>
              {bilingual && v.secondaryText && (
                <p className="text-xs sm:text-sm italic text-sanctuary-400 pl-5 leading-relaxed">
                  {v.secondaryText}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Prev / Next Chapter Buttons */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={chapter <= 1 || loading}
            onClick={() => loadChapter(chapter - 1, version, bilingual)}
            className="px-3.5 py-2 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-xs font-serif text-sanctuary-200 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Chương {Math.max(1, chapter - 1)}</span>
          </button>

          <button
            type="button"
            disabled={chapter >= book.totalChapters || loading}
            onClick={() => loadChapter(chapter + 1, version, bilingual)}
            className="px-3.5 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Chương {Math.min(book.totalChapters, chapter + 1)}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </article>
    </div>
  );
};
