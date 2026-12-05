"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Music2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";

interface CustomHymnDoc {
  _id: string;
  slug: string;
  number?: number | null;
  title: string;
  originalTitle?: string;
  author: string;
  category: "traditional" | "praise" | "contemporary" | "communion" | "christmas";
  categoryName: string;
  defaultKey: string;
  tempo: string;
  timeSignature: string;
  theme: string;
  stanzas: { id: string; label: string; lines: string[]; chordsLines?: string[] }[];
  createdAt?: string;
}

const EMPTY_FORM = {
  slug: "",
  number: "",
  title: "",
  originalTitle: "",
  author: "Thánh Ca Tin Lành Việt Nam",
  category: "traditional" as CustomHymnDoc["category"],
  defaultKey: "C",
  tempo: "Vừa phải (84 bpm)",
  timeSignature: "4/4",
  theme: "Thờ Phượng & Tôn Vinh",
  lyricsText: "",
};

function stanzasToEditableText(
  stanzas: { label: string; lines: string[] }[]
): string {
  return (stanzas || [])
    .map((st) => `${st.label}\n${(st.lines || []).join("\n")}`)
    .join("\n\n");
}

export const SuperadminHymnsManager: React.FC = () => {
  const [builtInCount, setBuiltInCount] = useState<number>(47);
  const [customHymns, setCustomHymns] = useState<CustomHymnDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [form, setForm] = useState(EMPTY_FORM);
  const [bulkText, setBulkText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const loadHymns = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/hymns");
      const json = await res.json();
      if (json.success) {
        setBuiltInCount(json.builtInCount || 47);
        setCustomHymns(json.data || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHymns();
  }, []);

  const handleSaveSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/superadmin/hymns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: form.slug.trim() || undefined,
          number: form.number.trim() ? Number(form.number.trim()) : null,
          title: form.title.trim(),
          originalTitle: form.originalTitle.trim(),
          author: form.author.trim(),
          category: form.category,
          defaultKey: form.defaultKey.trim() || "C",
          tempo: form.tempo.trim(),
          timeSignature: form.timeSignature.trim(),
          theme: form.theme.trim(),
          lyricsText: form.lyricsText,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setFeedback({ type: "ok", text: json.message || "Đã lưu bài Thánh Ca!" });
        setForm(EMPTY_FORM);
        loadHymns();
      } else {
        setFeedback({ type: "err", text: json.error || "Không thể lưu bài hát" });
      }
    } catch {
      setFeedback({ type: "err", text: "Lỗi kết nối máy chủ" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkImport = async () => {
    const raw = bulkText.trim();
    if (!raw) return;
    setIsSaving(true);
    setFeedback(null);

    try {
      let songs: any[] = [];
      if (raw.startsWith("[")) {
        songs = JSON.parse(raw);
      } else {
        // Parse blocks separated by "---" or "==="
        // Format:
        // Số: 123 (optional)
        // Tên: Tên bài Thánh Ca
        // Tone: G (optional)
        // Tác giả: ... (optional)
        //
        // Câu 1
        // Lời dòng 1...
        const blocks = raw.split(/\n(?:===+|---+)\n/).map((b) => b.trim()).filter(Boolean);
        for (const block of blocks) {
          const lines = block.split(/\r?\n/);
          let title = "";
          let number: number | null = null;
          let defaultKey = "C";
          let author = "Thánh Ca Tin Lành Việt Nam";
          let bodyStartIdx = 0;

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) {
              bodyStartIdx = i + 1;
              break;
            }
            const numMatch = line.match(/^(?:số|so|tc|#)\s*[:.]?\s*(\d+)/i);
            const titleMatch = line.match(/^(?:tên|ten|bài|bai|title)\s*[:.]\s*(.+)/i);
            const keyMatch = line.match(/^(?:tone|key|hợp âm)\s*[:.]\s*(.+)/i);
            const authorMatch = line.match(/^(?:tác giả|tac gia|author)\s*[:.]\s*(.+)/i);

            if (numMatch) number = Number(numMatch[1]);
            else if (titleMatch) title = titleMatch[1].trim();
            else if (keyMatch) defaultKey = keyMatch[1].trim();
            else if (authorMatch) author = authorMatch[1].trim();
            else if (!title && i === 0) {
              const inlineNum = line.match(/^(?:tc|thánh ca)?\s*#?(\d+)\s*[-:.]?\s*(.+)$/i);
              if (inlineNum) {
                number = Number(inlineNum[1]);
                title = inlineNum[2].trim();
              } else {
                title = line;
              }
            }
            bodyStartIdx = i + 1;
          }

          const lyricsText = lines.slice(bodyStartIdx).join("\n").trim();
          if (title && lyricsText) {
            songs.push({ title, number, defaultKey, author, lyricsText });
          }
        }
      }

      if (!Array.isArray(songs) || songs.length === 0) {
        setFeedback({
          type: "err",
          text: "Không nhận diện được bài hát nào. Kiểm tra lại cú pháp JSON hoặc mẫu văn bản.",
        });
        setIsSaving(false);
        return;
      }

      const res = await fetch("/api/superadmin/hymns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songs }),
      });
      const json = await res.json();
      if (json.success) {
        setFeedback({
          type: "ok",
          text:
            json.message +
            (json.errors?.length ? ` (${json.errors.length} bài bỏ qua do thiếu lời)` : ""),
        });
        setBulkText("");
        loadHymns();
      } else {
        setFeedback({ type: "err", text: json.error || "Nhập hàng loạt thất bại" });
      }
    } catch (err: any) {
      setFeedback({ type: "err", text: "Lỗi đọc dữ liệu: " + (err?.message || "JSON không hợp lệ") });
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (h: CustomHymnDoc) => {
    setMode("single");
    setForm({
      slug: h.slug,
      number: h.number ? String(h.number) : "",
      title: h.title,
      originalTitle: h.originalTitle || "",
      author: h.author || "",
      category: h.category || "traditional",
      defaultKey: h.defaultKey || "C",
      tempo: h.tempo || "Vừa phải (84 bpm)",
      timeSignature: h.timeSignature || "4/4",
      theme: h.theme || "Thờ Phượng & Tôn Vinh",
      lyricsText: stanzasToEditableText(h.stanzas),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (h: CustomHymnDoc) => {
    if (!confirm(`Xóa bài Thánh Ca "${h.title}" khỏi kho MongoDB?`)) return;
    try {
      const res = await fetch(`/api/superadmin/hymns?slug=${encodeURIComponent(h.slug)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setFeedback({ type: "ok", text: json.message });
        loadHymns();
      } else {
        setFeedback({ type: "err", text: json.error || "Không thể xóa" });
      }
    } catch {
      setFeedback({ type: "err", text: "Lỗi kết nối" });
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Summary Header */}
      <div className="bg-[#0e131d] border border-gold-400/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-gold-400 font-serif font-bold text-sm">
            <Music2 className="w-4 h-4" />
            <span>Kho Thánh Ca Tin Lành (Tự Đồng Bộ Web, Sitemap &amp; Trình Chiếu)</span>
          </div>
          <p className="text-xs text-sanctuary-300">
            Hiện có <strong className="text-white">{builtInCount} bài</strong> Thánh Ca Tin
            Lành chuẩn tích hợp sẵn và{" "}
            <strong className="text-gold-400">{customHymns.length} bài</strong> lưu thêm
            trong MongoDB. Mọi bài mới thêm sẽ tự hiện ngay tại{" "}
            <Link href="/thanh-ca" target="_blank" className="text-gold-400 underline">
              /thanh-ca
            </Link>{" "}
            và tự vào <code className="text-gold-300">/sitemap.xml</code>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === "single"
                ? "bg-gold-400 text-stone-950"
                : "bg-sanctuary-850 text-sanctuary-300 hover:text-white border border-white/10"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm / Sửa 1 Bài</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("bulk")}
            className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === "bulk"
                ? "bg-gold-400 text-stone-950"
                : "bg-sanctuary-850 text-sanctuary-300 hover:text-white border border-white/10"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Nhập Hàng Loạt</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
            feedback.type === "ok"
              ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/50 border-red-500/40 text-red-300"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Single Add/Edit Form */}
      {mode === "single" ? (
        <form
          onSubmit={handleSaveSingle}
          className="bg-[#0e131d] border border-white/[0.08] rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-sm text-white">
              {form.slug ? `Đang sửa bài (${form.slug})` : "Thêm Bài Thánh Ca Tin Lành Mới"}
            </h3>
            {form.slug && (
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="text-xs text-sanctuary-400 hover:text-gold-400 cursor-pointer"
              >
                + Soạn bài mới khác
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">
                Số Thánh Ca (nếu có):
              </label>
              <input
                type="number"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
                placeholder="VD: 245"
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs text-sanctuary-300 block mb-1">
                Tên Bài Thánh Ca *:
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VD: Chúa Là Đấng Chăn Giữ Tôi"
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">Tone Gốc:</label>
              <input
                type="text"
                value={form.defaultKey}
                onChange={(e) => setForm({ ...form, defaultKey: e.target.value })}
                placeholder="C, G, D, F, Bb..."
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">Thể Loại:</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as CustomHymnDoc["category"] })
                }
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="traditional">Thánh Ca Truyền Thống</option>
                <option value="praise">Ngợi Khen &amp; Tôn Vinh</option>
                <option value="contemporary">Thờ Phượng Hiện Đại</option>
                <option value="communion">Tiệc Thánh &amp; Thương Khó</option>
                <option value="christmas">Thánh Ca Giáng Sinh</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">
                Tên Tiếng Anh (Tùy chọn):
              </label>
              <input
                type="text"
                value={form.originalTitle}
                onChange={(e) => setForm({ ...form, originalTitle: e.target.value })}
                placeholder="VD: Savior, Like a Shepherd Lead Us"
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">Tác Giả:</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-sanctuary-300 block mb-1">Chủ Đề:</label>
              <input
                type="text"
                value={form.theme}
                onChange={(e) => setForm({ ...form, theme: e.target.value })}
                className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs text-sanctuary-300">
                Lời Bài Hát * (tách khổ bằng 1 dòng trống — hỗ trợ hợp âm dạng{" "}
                <code className="text-gold-400">[C]Lời bài [G]hát</code>):
              </label>
            </div>
            <textarea
              required
              rows={9}
              value={form.lyricsText}
              onChange={(e) => setForm({ ...form, lyricsText: e.target.value })}
              placeholder={`Câu 1\n[C]Dòng lời thứ nhất của câu một,\n[F]Dòng lời thứ hai [G]tiếp theo...\n\nĐiệp khúc\n[G]Điệp khúc ngợi khen [C]Chúa...`}
              className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl p-3 text-xs sm:text-sm text-white font-serif focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{isSaving ? "Đang lưu..." : "Lưu Vào Kho Thánh Ca"}</span>
          </button>
        </form>
      ) : (
        /* Bulk Import Form */
        <div className="bg-[#0e131d] border border-white/[0.08] rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-sm text-white">
              Nhập Hàng Loạt Thánh Ca (Văn Bản hoặc Mảng JSON)
            </h3>
            <p className="text-xs text-sanctuary-400 leading-relaxed">
              Dán nhiều bài ngăn cách nhau bằng dòng <code className="text-gold-400">===</code>{" "}
              (mỗi bài ghi dòng đầu là <code>TC 245 - Tên Bài</code> rồi cách 1 dòng trống tới
              lời bài hát), hoặc dán trực tiếp mảng JSON{" "}
              <code className="text-gold-400">
                [{`{"number": 245, "title": "...", "defaultKey": "G", "lyricsText": "..."}`}]
              </code>
              .
            </p>
          </div>

          <textarea
            rows={11}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={`TC 245 - Chúa Dẫn Đưa\nTone: G\n\nCâu 1\nLời bài hát câu 1...\n\nĐiệp khúc\nLời điệp khúc...\n===\nTC 300 - Ngợi Khen Cha\n\nCâu 1\nLời bài tiếp theo...`}
            className="w-full bg-[#131926] border border-white/10 focus:border-gold-400/60 rounded-xl p-3 text-xs text-white font-mono focus:outline-none"
          />

          <button
            type="button"
            disabled={isSaving || !bulkText.trim()}
            onClick={handleBulkImport}
            className="px-5 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{isSaving ? "Đang nhập..." : "Bắt Đầu Nhập Hàng Loạt"}</span>
          </button>
        </div>
      )}

      {/* Custom DB Hymns List */}
      <div className="bg-[#0e131d] border border-white/[0.08] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-sm text-white">
            Các Bài Thánh Ca Lưu Trong MongoDB ({customHymns.length})
          </h3>
          <button
            type="button"
            onClick={loadHymns}
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-300 cursor-pointer"
            title="Tải lại"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {customHymns.length === 0 ? (
          <p className="text-xs text-sanctuary-400 py-4 text-center">
            Chưa có bài Thánh Ca bổ sung trong MongoDB. Hiện trang đang phục vụ{" "}
            <strong>{builtInCount} bài Thánh Ca Tin Lành chuẩn</strong> tích hợp sẵn.
          </p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {customHymns.map((h) => (
              <div
                key={h._id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {h.number && (
                      <span className="px-2 py-0.5 rounded bg-gold-400/15 text-gold-400 font-mono text-[11px] font-bold">
                        TC #{h.number}
                      </span>
                    )}
                    <span className="font-serif font-bold text-white text-sm">
                      {h.title}
                    </span>
                    <span className="text-[11px] font-mono text-sanctuary-400">
                      Tone {h.defaultKey}
                    </span>
                  </div>
                  <p className="text-[11px] text-sanctuary-400 mt-0.5">
                    /{h.slug} • {h.stanzas?.length || 0} khổ • {h.author}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/thanh-ca/${h.slug}`}
                    target="_blank"
                    className="px-2.5 py-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border border-white/10 inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3 text-gold-400" />
                    <span>Xem</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleEdit(h)}
                    className="px-2.5 py-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 text-gold-300 border border-white/10 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(h)}
                    className="px-2.5 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
