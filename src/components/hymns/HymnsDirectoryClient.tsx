"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { HYMNS_DATABASE, WorshipSong } from "@/data/hymnsDataset";
import { getHymnPath } from "@/lib/seo";
import { Music2, Search, Guitar, ChevronRight } from "lucide-react";

const CATEGORIES: { id: "all" | WorshipSong["category"]; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "traditional", label: "Thánh Ca Truyền Thống" },
  { id: "praise", label: "Ngợi Khen & Tôn Vinh" },
  { id: "contemporary", label: "Thờ Phượng Hiện Đại" },
  { id: "communion", label: "Tiệc Thánh & Thương Khó" },
  { id: "christmas", label: "Giáng Sinh" },
];

function stripAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase();
}

export const HymnsDirectoryClient: React.FC<{ songs?: WorshipSong[] }> = ({
  songs = HYMNS_DATABASE,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | WorshipSong["category"]>("all");

  const filtered = useMemo(() => {
    const q = stripAccents(query.trim());
    return songs.filter((song) => {
      if (category !== "all" && song.category !== category) return false;
      if (!q) return true;
      const haystack = stripAccents(
        [
          song.title,
          song.originalTitle || "",
          song.author,
          song.theme,
          song.number ? `tc ${song.number} thanh ca ${song.number}` : "",
          song.stanzas.map((s) => s.lines.join(" ")).join(" "),
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }, [songs, query, category]);

  return (
    <div className="space-y-5">
      {/* Search & Category Filter */}
      <div className="p-4 sm:p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-3.5 shadow-lg">
        <div className="relative">
          <Search className="w-4 h-4 text-sanctuary-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên bài, số Thánh Ca (vd: 415, 280), lời bài hát hoặc tác giả..."
            className="w-full bg-sanctuary-900 border border-white/10 focus:border-gold-400/60 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-sanctuary-100 placeholder-sanctuary-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-serif whitespace-nowrap transition-colors border cursor-pointer ${
                category === cat.id
                  ? "bg-gold-400 text-stone-950 font-bold border-gold-300"
                  : "bg-sanctuary-900 text-sanctuary-300 hover:text-sanctuary-100 border-white/[0.08]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Song Grid */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-sanctuary-950 border border-white/[0.08] text-center space-y-2">
          <Music2 className="w-8 h-8 text-sanctuary-500 mx-auto" />
          <p className="font-serif text-sm text-sanctuary-300">
            Không tìm thấy bài Thánh Ca nào khớp với từ khóa &ldquo;{query}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((song) => {
            const previewLine = song.stanzas[0]?.lines.slice(0, 2).join(" / ") || "";
            return (
              <Link
                key={song.id}
                href={getHymnPath(song.id)}
                className="group p-4 sm:p-5 rounded-2xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/45 transition-all flex flex-col justify-between gap-3 shadow-md"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-serif font-semibold bg-gold-400/15 text-gold-400 border border-gold-400/30">
                      {song.number ? `Thánh Ca #${song.number}` : song.categoryName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-sanctuary-400 bg-sanctuary-900 px-2 py-0.5 rounded border border-white/[0.06]">
                      <Guitar className="w-3 h-3 text-gold-400" />
                      Tone {song.defaultKey}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-serif text-base font-bold text-sanctuary-100 group-hover:text-gold-400 transition-colors leading-snug">
                      {song.title}
                    </h2>
                    {song.originalTitle && (
                      <p className="text-[11px] italic text-sanctuary-400 mt-0.5">
                        {song.originalTitle}
                      </p>
                    )}
                  </div>

                  {previewLine && (
                    <p className="text-xs text-sanctuary-400 line-clamp-2 italic font-serif">
                      &ldquo;{previewLine}...&rdquo;
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-sanctuary-400">
                  <span className="truncate pr-2">{song.theme}</span>
                  <span className="inline-flex items-center gap-0.5 text-gold-400 font-serif font-semibold shrink-0">
                    Lời &amp; Hợp âm
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
