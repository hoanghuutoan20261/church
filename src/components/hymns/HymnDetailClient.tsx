"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  WorshipSong,
  transposeChord,
  transposeChordsLine,
} from "@/data/hymnsDataset";
import {
  Check,
  Copy,
  Guitar,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";

export const HymnDetailClient: React.FC<{ song: WorshipSong }> = ({ song }) => {
  const [semitones, setSemitones] = useState(0);
  const [showChords, setShowChords] = useState(true);
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [copied, setCopied] = useState(false);

  // Musician / Stage Fullscreen Mode + Auto-Scroll
  const [isMusicianMode, setIsMusicianMode] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState<1 | 2 | 3>(1);
  const stageScrollRef = useRef<HTMLDivElement>(null);

  const currentKey = transposeChord(song.defaultKey, semitones);

  // Close Musician Mode on ESC
  useEffect(() => {
    if (!isMusicianMode) {
      setIsAutoScrolling(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMusicianMode(false);
        setIsAutoScrolling(false);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsAutoScrolling((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMusicianMode]);

  // Smooth Auto-scroll interval (works in both Musician Mode & normal reading)
  useEffect(() => {
    if (!isAutoScrolling) return;
    const pixelsPerTick = scrollSpeed === 3 ? 2 : 1;
    const intervalMs = scrollSpeed === 1 ? 55 : scrollSpeed === 2 ? 32 : 28;
    const id = window.setInterval(() => {
      if (isMusicianMode && stageScrollRef.current) {
        stageScrollRef.current.scrollTop += pixelsPerTick;
      } else {
        window.scrollBy({ top: pixelsPerTick });
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isAutoScrolling, scrollSpeed, isMusicianMode]);

  const handleCopyLyrics = () => {
    const header = `${song.number ? `Thánh Ca #${song.number}: ` : ""}${song.title}${
      song.originalTitle ? ` (${song.originalTitle})` : ""
    }\nTone: ${currentKey} | Tác giả: ${song.author}\nNguồn: https://hoithanhvn.com/thanh-ca/${song.id}\n\n`;
    const body = song.stanzas
      .map((st) => `[${st.label}]\n${st.lines.join("\n")}`)
      .join("\n\n");
    navigator.clipboard?.writeText(header + body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const lyricSizeClass =
    fontSize === "lg"
      ? "text-base sm:text-lg"
      : fontSize === "sm"
      ? "text-xs sm:text-sm"
      : "text-sm sm:text-base";

  const renderLyricsBody = (stageMode: boolean) => (
    <div className={stageMode ? "space-y-8 max-w-4xl mx-auto" : "space-y-6"}>
      {song.stanzas.map((stanza) => (
        <section key={stanza.id} className="space-y-2.5">
          <h2
            className={`${
              stageMode ? "text-sm" : "text-xs"
            } uppercase tracking-wider font-serif font-bold text-gold-400 border-b border-white/[0.08] pb-1`}
          >
            {stanza.label}
          </h2>
          <div className={stageMode ? "space-y-4" : "space-y-3"}>
            {stanza.lines.map((line, idx) => {
              const chordLine = stanza.chordsLines?.[idx];
              const transposed = chordLine
                ? transposeChordsLine(chordLine, semitones)
                : "";
              return (
                <div key={idx} className="space-y-0.5">
                  {showChords && transposed && (
                    <pre
                      className={`font-mono font-bold text-gold-400 whitespace-pre-wrap leading-tight overflow-x-auto ${
                        stageMode ? "text-base sm:text-xl" : "text-xs sm:text-sm"
                      }`}
                    >
                      {transposed}
                    </pre>
                  )}
                  <p
                    className={`font-serif text-sanctuary-100 leading-relaxed ${
                      stageMode ? "text-xl sm:text-2xl" : lyricSizeClass
                    }`}
                  >
                    {line}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Interactive Transpose, Auto-Scroll & Musician Mode Toolbar */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-sanctuary-950 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shadow-md">
        {/* Key Transposer */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-serif font-semibold text-sanctuary-300">
            <Guitar className="w-4 h-4 text-gold-400" />
            <span>Tone:</span>
            <strong className="font-mono text-sm text-gold-400 min-w-[2.2rem] text-center bg-sanctuary-900 px-2 py-0.5 rounded border border-gold-400/35">
              {currentKey}
            </strong>
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSemitones((s) => Math.max(-6, s - 1))}
              className="p-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 cursor-pointer"
              title="Hạ nửa cung (-1)"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSemitones((s) => Math.min(6, s + 1))}
              className="p-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 cursor-pointer"
              title="Nâng nửa cung (+1)"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            {semitones !== 0 && (
              <button
                type="button"
                onClick={() => setSemitones(0)}
                className="px-2 py-1 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-[11px] text-sanctuary-300 inline-flex items-center gap-1 cursor-pointer"
                title="Về tone gốc"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Gốc ({song.defaultKey})</span>
              </button>
            )}
          </div>
        </div>

        {/* Display, Auto-Scroll & Musician Mode Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowChords((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              showChords
                ? "bg-gold-400/15 text-gold-400 border-gold-400/40"
                : "bg-sanctuary-900 text-sanctuary-300 border-white/10"
            }`}
          >
            {showChords ? "Đang hiện Hợp âm" : "Hiện Hợp âm"}
          </button>

          <button
            type="button"
            onClick={() => setIsAutoScrolling((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isAutoScrolling
                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                : "bg-sanctuary-900 text-sanctuary-200 border-white/10 hover:bg-sanctuary-850"
            }`}
            title="Tự động cuộn trang khi đang đàn hát"
          >
            {isAutoScrolling ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 text-gold-400" />
            )}
            <span>{isAutoScrolling ? "Dừng cuộn" : "Tự cuộn"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMusicianMode(true)}
            className="px-3 py-1.5 rounded-lg bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Chế độ Ban Nhạc toàn màn hình chữ lớn, dễ nhìn khi đặt trên giá nhạc"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Chế Độ Ban Nhạc</span>
          </button>

          <div className="inline-flex rounded-lg border border-white/10 overflow-hidden text-xs">
            {(["sm", "md", "lg"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                  fontSize === sz
                    ? "bg-gold-400 text-stone-950 font-bold"
                    : "bg-sanctuary-900 text-sanctuary-300 hover:text-sanctuary-100"
                }`}
              >
                {sz === "sm" ? "A-" : sz === "md" ? "A" : "A+"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyLyrics}
            className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-xs text-sanctuary-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Đã chép lời</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-gold-400" />
                <span>Chép Lời</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Full Lyrics & Chords Sheet (100% SSR rendered for Googlebot) */}
      <div className="p-5 sm:p-7 rounded-2xl bg-sanctuary-950 border border-white/[0.08] shadow-xl">
        {renderLyricsBody(false)}
      </div>

      {/* Fullscreen Musician / Stage View Overlay (clean high-contrast dark stage mode for iPad/phone on music stands) */}
      {isMusicianMode && (
        <div
          data-keep-dark
          className="fixed inset-0 z-50 bg-[#0b0d10] text-stone-100 flex flex-col"
        >
          {/* Compact Stage Top Bar */}
          <div className="px-4 sm:px-6 py-3 bg-[#11141a] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <p className="font-serif font-bold text-sm sm:text-base text-white truncate">
                {song.number ? `TC #${song.number}: ` : ""}
                {song.title}
              </p>
              <p className="text-[11px] text-stone-400 font-mono">
                Tone {currentKey} • Nhịp {song.timeSignature} • {song.tempo}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Quick Transpose */}
              <button
                type="button"
                onClick={() => setSemitones((s) => Math.max(-6, s - 1))}
                className="px-2 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-mono text-white cursor-pointer"
                title="Hạ tone"
              >
                -1
              </button>
              <span className="px-2 py-1 rounded bg-gold-400/20 text-gold-300 font-mono text-xs font-bold">
                {currentKey}
              </span>
              <button
                type="button"
                onClick={() => setSemitones((s) => Math.min(6, s + 1))}
                className="px-2 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-mono text-white cursor-pointer"
                title="Nâng tone"
              >
                +1
              </button>

              {/* Toggle Chords */}
              <button
                type="button"
                onClick={() => setShowChords((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                  showChords
                    ? "bg-gold-400/20 border-gold-400/50 text-gold-300"
                    : "bg-stone-800 border-white/10 text-stone-300"
                }`}
              >
                Hợp âm
              </button>

              {/* Auto-Scroll & Speed */}
              <button
                type="button"
                onClick={() => setIsAutoScrolling((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  isAutoScrolling
                    ? "bg-emerald-600 text-white"
                    : "bg-stone-800 hover:bg-stone-700 text-stone-100"
                }`}
              >
                {isAutoScrolling ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAutoScrolling ? "Tạm dừng" : "Tự cuộn"}</span>
              </button>

              <div className="inline-flex rounded-lg border border-white/10 overflow-hidden text-[11px]">
                {([1, 2, 3] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setScrollSpeed(sp)}
                    className={`px-2 py-1.5 cursor-pointer ${
                      scrollSpeed === sp
                        ? "bg-gold-400 text-stone-950 font-bold"
                        : "bg-stone-900 text-stone-300"
                    }`}
                    title={`Tốc độ cuộn mức ${sp}`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMusicianMode(false);
                  setIsAutoScrolling(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thoát (ESC)</span>
              </button>
            </div>
          </div>

          {/* Scrollable Large-Print Lyrics Canvas */}
          <div
            ref={stageScrollRef}
            className="flex-1 overflow-y-auto px-5 sm:px-10 py-8 pb-40"
          >
            {renderLyricsBody(true)}
          </div>
        </div>
      )}
    </div>
  );
};
