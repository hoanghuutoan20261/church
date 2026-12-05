import { connectDB } from "@/lib/mongoose";
import { Hymn, HymnCategory } from "@/models/Hymn";
import { HYMNS_DATABASE, SongStanza, WorshipSong } from "@/data/hymnsDataset";
import { slugifyVietnamese } from "@/lib/seo";

export const HYMN_CATEGORY_LABELS: Record<HymnCategory, string> = {
  traditional: "Thánh Ca Truyền Thống",
  praise: "Ngợi Khen & Tôn Vinh",
  contemporary: "Thờ Phượng Hiện Đại",
  communion: "Tiệc Thánh & Thương Khó",
  christmas: "Thánh Ca Giáng Sinh",
};

/**
 * Chuyển văn bản lời bài hát (hỗ trợ cả lời thuần và hợp âm kiểu ChordPro `[C]Lời [G]hát`)
 * thành danh sách SongStanza chuẩn.
 */
export function parseLyricsTextToStanzas(rawText: string): SongStanza[] {
  const clean = (rawText || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];

  const blocks = clean.split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean);
  const stanzas: SongStanza[] = [];
  let verseCounter = 1;
  let chorusCounter = 1;

  for (const block of blocks) {
    const rawLines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (rawLines.length === 0) continue;

    let label = "";
    let contentLines = rawLines;

    // Detect explicit header line: [Câu 1], Câu 1:, Điệp khúc:, ĐK:, Chorus:, 1., etc.
    const first = rawLines[0];
    const headerMatch = first.match(
      /^\[?\s*(Câu\s*\d+|Đoạn\s*\d+|Điệp\s*khúc|ĐK|Chorus|Verse\s*\d+|Bridge|Kết(?:\s*khúc)?|Phiên\s*khúc\s*\d+)\s*\]?\s*:?\s*(.*)$/i
    );
    const numOnlyMatch = first.match(/^(\d+)\.\s*(.*)$/);

    if (headerMatch) {
      const rawLabel = headerMatch[1].trim();
      if (/^(đk|chorus|điệp\s*khúc)$/i.test(rawLabel)) {
        label = "Điệp khúc";
      } else {
        label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
      }
      const restOfFirst = headerMatch[2]?.trim();
      contentLines = restOfFirst
        ? [restOfFirst, ...rawLines.slice(1)]
        : rawLines.slice(1);
    } else if (numOnlyMatch) {
      label = `Câu ${numOnlyMatch[1]}`;
      const restOfFirst = numOnlyMatch[2]?.trim();
      contentLines = restOfFirst
        ? [restOfFirst, ...rawLines.slice(1)]
        : rawLines.slice(1);
    } else {
      label = `Câu ${verseCounter}`;
    }

    if (contentLines.length === 0) continue;

    const isChorus = /điệp\s*khúc|chorus/i.test(label);
    const id = isChorus ? `c${chorusCounter++}` : `v${verseCounter++}`;

    // Parse inline ChordPro chords like "[C]Khi sống [G/B]phẳng lặng"
    let hasInlineChords = false;
    const parsedLines: string[] = [];
    const parsedChords: string[] = [];

    for (const line of contentLines) {
      if (/\[[A-G][#b]?[^\]]*\]/.test(line)) {
        hasInlineChords = true;
        let textOut = "";
        let chordOut = "";
        let i = 0;
        while (i < line.length) {
          if (line[i] === "[") {
            const closeIdx = line.indexOf("]", i);
            if (closeIdx > i + 1) {
              const chord = line.slice(i + 1, closeIdx).trim();
              while (chordOut.length < textOut.length) chordOut += " ";
              if (chordOut.length > textOut.length && !chordOut.endsWith(" ")) {
                chordOut += " ";
              }
              chordOut += chord;
              i = closeIdx + 1;
              continue;
            }
          }
          textOut += line[i];
          i++;
        }
        parsedLines.push(textOut.trim());
        parsedChords.push(chordOut);
      } else {
        parsedLines.push(line);
        parsedChords.push("");
      }
    }

    stanzas.push({
      id,
      label,
      lines: parsedLines,
      ...(hasInlineChords ? { chordsLines: parsedChords } : {}),
    });
  }

  return stanzas;
}

export function generateHymnSlug(title: string, number?: number | null): string {
  if (number && Number.isFinite(number) && number > 0) {
    return `tc-${Math.floor(number)}`;
  }
  const base = slugifyVietnamese(title || "thanh-ca").slice(0, 50) || "thanh-ca";
  return `tc-${base}`;
}

function mapDocToWorshipSong(doc: any): WorshipSong {
  const cat = (doc.category || "traditional") as HymnCategory;
  return {
    id: doc.slug,
    number: typeof doc.number === "number" ? doc.number : null,
    title: doc.title,
    originalTitle: doc.originalTitle || undefined,
    author: doc.author || "Thánh Ca Tin Lành Việt Nam",
    category: cat,
    categoryName: doc.categoryName || HYMN_CATEGORY_LABELS[cat] || "Thánh Ca Truyền Thống",
    defaultKey: doc.defaultKey || "C",
    tempo: doc.tempo || "Vừa phải (84 bpm)",
    timeSignature: doc.timeSignature || "4/4",
    theme: doc.theme || "Thờ Phượng & Tôn Vinh",
    stanzas: Array.isArray(doc.stanzas)
      ? doc.stanzas.map((st: any, idx: number) => ({
          id: st.id || `s-${idx + 1}`,
          label: st.label || `Câu ${idx + 1}`,
          lines: Array.isArray(st.lines) ? st.lines : [],
          ...(Array.isArray(st.chordsLines) && st.chordsLines.length > 0
            ? { chordsLines: st.chordsLines }
            : {}),
        }))
      : [],
  };
}

function sortHymns(songs: WorshipSong[]): WorshipSong[] {
  return [...songs].sort((a, b) => {
    const aNum = typeof a.number === "number" ? a.number : Infinity;
    const bNum = typeof b.number === "number" ? b.number : Infinity;
    if (aNum !== bNum) return aNum - bNum;
    return a.title.localeCompare(b.title, "vi");
  });
}

/**
 * Hợp nhất toàn bộ kho Thánh Ca: MongoDB (ưu tiên) + 47 bài Thánh Ca Tin Lành nền tảng.
 */
export async function getAllPublishedHymns(): Promise<WorshipSong[]> {
  const byId = new Map<string, WorshipSong>();
  for (const builtIn of HYMNS_DATABASE) {
    byId.set(builtIn.id, builtIn);
  }

  try {
    await connectDB();
    const docs = await Hymn.find({ isPublished: true }).lean();
    for (const doc of docs) {
      const mapped = mapDocToWorshipSong(doc);
      if (mapped.id) {
        byId.set(mapped.id, mapped);
      }
    }
  } catch (err) {
    console.warn("DB hymn lookup fallback to built-in dataset:", err);
  }

  return sortHymns(Array.from(byId.values()));
}

export async function getHymnById(id: string): Promise<WorshipSong | null> {
  const cleanId = decodeURIComponent(id || "").toLowerCase().trim();
  if (!cleanId) return null;

  try {
    await connectDB();
    const doc = await Hymn.findOne({ slug: cleanId, isPublished: true }).lean();
    if (doc) return mapDocToWorshipSong(doc);
  } catch {
    // Fallback to built-in dataset
  }

  return HYMNS_DATABASE.find((s) => s.id.toLowerCase() === cleanId) || null;
}
