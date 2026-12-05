import { BibleBook } from "@/data/bibleBooks";
import {
  FOUNDATIONAL_CHAPTERS,
  getChapterVerses,
  getVerseTextByTranslation,
} from "@/data/bibleDataset";
import { getTranslationInfo } from "@/data/bibleTranslations";

export interface ServerBibleVerse {
  verse: number;
  text: string;
}

const serverChapterCache = new Map<string, ServerBibleVerse[]>();

export const BOOK_CATEGORY_LABELS: Record<BibleBook["category"], string> = {
  law: "Ngũ Kinh (Luật Pháp)",
  history: "Sách Lịch Sử",
  poetry: "Sách Thi Ca & Khôn Ngoan",
  prophet_major: "Đại Tiên Tri",
  prophet_minor: "Tiểu Tiên Tri",
  gospel: "Sách Phúc Âm",
  apostolic_history: "Lịch Sử Hội Thánh Sơ Khai",
  epistle_paul: "Thư Tín Phao-lô",
  epistle_general: "Thư Tín Chung",
  prophecy: "Sách Tiên Tri Khải Huyền",
};

export const FEATURED_CHAPTER_BY_BOOK: Record<string, number> = {
  PSA: 23,
  PRO: 3,
  ISA: 40,
  MAT: 5,
  JHN: 3,
  ROM: 8,
  "1CO": 13,
  PHP: 4,
};

export async function getServerBibleChapter(
  book: BibleBook,
  chapter: number,
  versionId = "BTT"
): Promise<ServerBibleVerse[]> {
  const safeChapter = Math.min(Math.max(1, chapter), book.totalChapters);
  const trans = getTranslationInfo(versionId);
  const cacheKey = `${trans.id}_${book.id}_${safeChapter}`;

  if (serverChapterCache.has(cacheKey)) {
    return serverChapterCache.get(cacheKey)!;
  }

  // 1. Try authentic full text from bolls.life with fast timeout
  if (trans.bollsCode) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(
        `https://bolls.life/get-chapter/${trans.bollsCode}/${book.bookNumber}/${safeChapter}/`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json" },
          next: { revalidate: 86400 },
        }
      );
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const verses = data.map((item: any) => ({
            verse: Number(item.verse),
            text: String(item.text || "")
              .replace(/<[^>]+>/g, "")
              .replace(/\s+/g, " ")
              .trim(),
          }));
          serverChapterCache.set(cacheKey, verses);
          return verses;
        }
      }
    } catch {
      // Fall through to local foundational/fallback dataset
    }
  }

  // 2. Local foundational chapter
  const localKey = `${book.id}_${safeChapter}`;
  const localChapter = FOUNDATIONAL_CHAPTERS[localKey];
  if (localChapter && localChapter.length > 0) {
    return localChapter.map((v) => ({
      verse: v.verse,
      text: getVerseTextByTranslation(v, trans.id),
    }));
  }

  // 3. Fallback local chapter generator
  const fallback = getChapterVerses(book.id, safeChapter, book.name);
  return fallback.map((v) => ({
    verse: v.verse,
    text: getVerseTextByTranslation(v, trans.id),
  }));
}
