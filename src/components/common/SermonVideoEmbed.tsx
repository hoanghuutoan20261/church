"use client";

import React, { useState } from "react";
import { Play, Video, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";
import { parseSermonVideoUrl } from "@/lib/streamConfig";

interface SermonVideoEmbedProps {
  url: string;
  title?: string;
  posterUrl?: string;
  /** Chế độ xem trước nhỏ gọn trong form đăng/sửa bài */
  compact?: boolean;
  className?: string;
}

/**
 * Trình phát video bài giảng nhúng (YouTube, Facebook, Google Drive, MP4).
 * Mặc định hiển thị ảnh bìa + nút Phát (click-to-play) để trang tải nhanh,
 * chỉ nạp iframe khi người dùng bấm xem.
 */
export const SermonVideoEmbed: React.FC<SermonVideoEmbedProps> = ({
  url,
  title = "Video bài giảng",
  posterUrl,
  compact = false,
  className = "",
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const parsed = parseSermonVideoUrl(url);

  if (!parsed) return null;

  const coverImg = posterUrl?.trim() || parsed.thumbnailUrl || "";

  // Compact status + thumbnail preview for Admin / Wall post forms
  if (compact) {
    const isEmbeddable = parsed.provider !== "external";
    return (
      <div className={`rounded-xl border border-stone-800 bg-stone-900/70 p-2.5 flex items-center gap-3 ${className}`}>
        <div
          data-keep-dark
          className="relative w-24 h-14 rounded-lg overflow-hidden bg-black shrink-0 border border-white/10 flex items-center justify-center"
        >
          {coverImg ? (
            <img
              src={coverImg}
              alt={title}
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <Video className="w-5 h-5 text-[#c5a059]" />
          )}
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="w-6 h-6 rounded-full bg-[#c5a059] text-stone-950 flex items-center justify-center shadow">
              <Play className="w-3 h-3 fill-current ml-0.5" />
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5">
            {isEmbeddable ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            )}
            <span className="font-serif font-bold text-stone-100 truncate">
              Đã nhận diện: {parsed.providerLabel}
            </span>
          </div>
          <p className="text-[11px] text-stone-400 truncate">
            {isEmbeddable
              ? "Video sẽ phát trực tiếp ngay trong bài đăng và Kho Bài Giảng."
              : "Đường dẫn sẽ hiển thị nút mở xem video ngoài trang."}
          </p>
        </div>
      </div>
    );
  }

  // External non-embeddable video link fallback
  if (parsed.provider === "external") {
    return (
      <a
        href={parsed.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border border-stone-800 bg-stone-900/70 hover:border-[#c5a059]/60 transition-colors group ${className}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#c5a059]/15 border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059] shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-xs sm:text-sm font-bold text-stone-100 truncate group-hover:text-[#c5a059] transition-colors">
              {title || "Xem Video Bài Giảng"}
            </p>
            <p className="text-[11px] text-stone-400 truncate">{parsed.originalUrl}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#c5a059] text-stone-950 font-serif font-bold text-xs shrink-0">
          <span>Mở Video</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </a>
    );
  }

  // Direct HTML5 MP4/WebM player
  if (parsed.provider === "direct") {
    return (
      <div
        data-keep-dark
        className={`relative aspect-video w-full overflow-hidden rounded-lg border border-stone-800 bg-black shadow-md ${className}`}
      >
        <video
          src={parsed.originalUrl}
          poster={coverImg || undefined}
          controls
          playsInline
          preload="metadata"
          className="w-full h-full object-contain bg-black"
        />
      </div>
    );
  }

  // Embedded iframe player (YouTube / Facebook / Google Drive) with Click-to-Play Facade
  return (
    <div
      data-keep-dark
      className={`relative aspect-video w-full overflow-hidden rounded-lg border border-stone-800 bg-black shadow-md group ${className}`}
    >
      {isPlaying && parsed.embedUrl ? (
        <>
          <iframe
            src={parsed.embedUrl}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
          {parsed.provider === "facebook" && (
            <a
              href={parsed.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-2 right-2 z-10 px-2.5 py-1 rounded-md bg-black/75 hover:bg-black text-[11px] text-stone-200 border border-white/15 inline-flex items-center gap-1 backdrop-blur-sm transition-colors"
              title="Mở video trực tiếp trên Facebook"
            >
              <span>Mở trên Facebook</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsPlaying(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsPlaying(true);
            }
          }}
          className="relative w-full h-full flex flex-col items-center justify-center text-left cursor-pointer focus:outline-none"
          aria-label={`Phát video: ${title}`}
        >
          {coverImg ? (
            <img
              src={coverImg}
              alt={title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover brightness-[0.82] group-hover:scale-[1.02] transition-transform duration-500"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#161b26] via-[#0e121a] to-[#080a0f]" />
          )}

          {/* Subtle dark vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/35" />

          {/* Top-left provider pill */}
          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 border border-white/15 text-[11px] font-medium text-stone-100 backdrop-blur-sm">
            <Video className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>{parsed.providerLabel}</span>
          </div>

          {/* Top-right open original link */}
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 z-10 p-1.5 rounded-md bg-black/65 hover:bg-black/90 border border-white/15 text-stone-200 hover:text-[#c5a059] backdrop-blur-sm transition-colors"
            title={`Mở trên ${parsed.providerLabel}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Center dignified play button */}
          <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#c5a059]/95 group-hover:bg-[#d6b068] text-stone-950 flex items-center justify-center shadow-2xl group-hover:scale-105 transition-all ring-4 ring-black/30">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
          </div>

          {/* Bottom hint */}
          <div className="absolute bottom-3 inset-x-3 z-10 flex items-center justify-between gap-2 text-[11px] text-stone-200">
            <span className="font-serif font-semibold truncate drop-shadow">{title}</span>
            <span className="px-2 py-0.5 rounded bg-black/65 border border-white/10 text-[10px] text-[#e2c27d] whitespace-nowrap shrink-0">
              Bấm để phát
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SermonVideoEmbed;
