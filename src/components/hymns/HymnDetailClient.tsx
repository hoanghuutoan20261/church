"use client";

import React, { useState } from "react";
import {
  WorshipSong,
  transposeChord,
  transposeChordsLine,
} from "@/data/hymnsDataset";
import { Check, Copy, Guitar, Minus, Plus, RotateCcw } from "lucide-react";

export const HymnDetailClient: React.FC<{ song: WorshipSong }> = ({ song }) => {
  const [semitones, setSemitones] = useState(0);
  const [showChords, setShowChords] = useState(true);
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [copied, setCopied] = useState(false);

  const currentKey = transposeChord(song.defaultKey, semitones);

  const handleCopyLyrics = () => {
    const header = `${song.number ? `Thánh Ca #${song.number}: ` : ""}${song.title}${
      song.originalTitle ? ` (${song.originalTitle})` : ""
    }\nTone: ${currentKey} | Tác giả: ${song.author}\n\n`;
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

  return (
    <div className="space-y-5">
      {/* Interactive Transpose & Display Toolbar */}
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

        {/* Display Controls */}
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
      <div className="p-5 sm:p-7 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-6 shadow-xl">
        {song.stanzas.map((stanza) => (
          <section key={stanza.id} className="space-y-2.5">
            <h2 className="text-xs uppercase tracking-wider font-serif font-bold text-gold-400 border-b border-white/[0.06] pb-1">
              {stanza.label}
            </h2>
            <div className="space-y-3">
              {stanza.lines.map((line, idx) => {
                const chordLine = stanza.chordsLines?.[idx];
                const transposed = chordLine
                  ? transposeChordsLine(chordLine, semitones)
                  : "";
                return (
                  <div key={idx} className="space-y-0.5">
                    {showChords && transposed && (
                      <pre className="font-mono text-xs sm:text-sm font-bold text-gold-400 whitespace-pre-wrap leading-tight overflow-x-auto">
                        {transposed}
                      </pre>
                    )}
                    <p
                      className={`font-serif text-sanctuary-100 leading-relaxed ${lyricSizeClass}`}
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
    </div>
  );
};
