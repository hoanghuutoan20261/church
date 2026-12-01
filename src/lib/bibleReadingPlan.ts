import { BIBLE_BOOKS, BibleBook } from "@/data/bibleBooks";

export type ReadingPlanId = "one_year" | "nt_psalms_90" | "gospels_30";

export interface ReadingPassage {
  /** Mã duy nhất: e.g. "GEN-1" */
  key: string;
  bookId: string;
  bookName: string;
  chapter: number;
  testament: "OT" | "NT";
}

export interface ReadingDay {
  day: number; // 1..totalDays
  passages: ReadingPassage[];
  /** Nhãn tóm tắt dễ đọc, ví dụ: "Sáng Thế Ký 1–3 • Ma-thi-ơ 1" */
  summary: string;
}

export interface ReadingPlanDefinition {
  id: ReadingPlanId;
  title: string;
  subtitle: string;
  totalDays: number;
  dailyPace: string;
  description: string;
}

export const READING_PLANS: ReadingPlanDefinition[] = [
  {
    id: "one_year",
    title: "Kinh Thánh Trọn Bộ 1 Năm",
    subtitle: "365 ngày • Song song Cựu Ước & Tân Ước",
    totalDays: 365,
    dailyPace: "~3–4 chương / ngày",
    description:
      "Đọc trọn vẹn 66 sách Kinh Thánh (1.189 chương) trong một năm, kết hợp mỗi ngày đọc cả Cựu Ước lẫn Tân Ước.",
  },
  {
    id: "nt_psalms_90",
    title: "Tân Ước & Thi Thiên — Châm Ngôn",
    subtitle: "90 ngày • Nuôi dưỡng đời sống thuộc linh",
    totalDays: 90,
    dailyPace: "~4–5 chương / ngày",
    description:
      "Hoàn tất toàn bộ Tân Ước cùng sách Thi Thiên và Châm Ngôn trong 3 tháng — lý tưởng cho người mới và tín hữu bận rộn.",
  },
  {
    id: "gospels_30",
    title: "4 Sách Phúc Âm Trong 30 Ngày",
    subtitle: "30 ngày • Bước đi cùng Chúa Giê-xu",
    totalDays: 30,
    dailyPace: "3 chương / ngày",
    description:
      "Đọc trọn Ma-thi-ơ, Mác, Lu-ca và Giăng trong 1 tháng để hiểu sâu sắc cuộc đời và lời dạy của Chúa Cứu Thế.",
  },
];

function expandChapters(books: BibleBook[]): ReadingPassage[] {
  const result: ReadingPassage[] = [];
  for (const b of books) {
    for (let ch = 1; ch <= b.totalChapters; ch++) {
      result.push({
        key: `${b.id}-${ch}`,
        bookId: b.id,
        bookName: b.name,
        chapter: ch,
        testament: b.testament,
      });
    }
  }
  return result;
}

/** Phân bổ đều `items` vào `totalDays` ngày mà không bỏ sót chương nào */
function sliceForDay(items: ReadingPassage[], dayIndex0: number, totalDays: number): ReadingPassage[] {
  const start = Math.floor((dayIndex0 * items.length) / totalDays);
  const end = Math.floor(((dayIndex0 + 1) * items.length) / totalDays);
  return items.slice(start, end);
}

/** Gộp các chương liên tiếp cùng một sách thành dạng gọn: "Sáng Thế Ký 1–3 • Ma-thi-ơ 1" */
export function formatPassagesSummary(passages: ReadingPassage[]): string {
  if (passages.length === 0) return "";
  const groups: { bookName: string; start: number; end: number }[] = [];

  for (const p of passages) {
    const last = groups[groups.length - 1];
    if (last && last.bookName === p.bookName && p.chapter === last.end + 1) {
      last.end = p.chapter;
    } else {
      groups.push({ bookName: p.bookName, start: p.chapter, end: p.chapter });
    }
  }

  return groups
    .map((g) =>
      g.start === g.end ? `${g.bookName} ${g.start}` : `${g.bookName} ${g.start}–${g.end}`
    )
    .join(" • ");
}

const planCache = new Map<ReadingPlanId, ReadingDay[]>();

/**
 * Trả về danh sách đầy đủ các ngày đọc cho kế hoạch được chọn.
 */
export function getReadingPlanDays(planId: ReadingPlanId): ReadingDay[] {
  const cached = planCache.get(planId);
  if (cached) return cached;

  const otBooks = BIBLE_BOOKS.filter((b) => b.testament === "OT");
  const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === "NT");

  let days: ReadingDay[] = [];

  if (planId === "one_year") {
    const otChapters = expandChapters(otBooks); // 929 chapters
    const ntChapters = expandChapters(ntBooks); // 260 chapters
    const totalDays = 365;
    for (let i = 0; i < totalDays; i++) {
      const passages = [
        ...sliceForDay(otChapters, i, totalDays),
        ...sliceForDay(ntChapters, i, totalDays),
      ];
      days.push({
        day: i + 1,
        passages,
        summary: formatPassagesSummary(passages),
      });
    }
  } else if (planId === "nt_psalms_90") {
    const ntChapters = expandChapters(ntBooks); // 260 chapters
    const wisdomBooks = BIBLE_BOOKS.filter((b) => b.id === "PSA" || b.id === "PRO"); // 181 chapters
    const wisdomChapters = expandChapters(wisdomBooks);
    const totalDays = 90;
    for (let i = 0; i < totalDays; i++) {
      const passages = [
        ...sliceForDay(ntChapters, i, totalDays),
        ...sliceForDay(wisdomChapters, i, totalDays),
      ];
      days.push({
        day: i + 1,
        passages,
        summary: formatPassagesSummary(passages),
      });
    }
  } else {
    // 4 Gospels in 30 days
    const gospelBooks = BIBLE_BOOKS.filter((b) => b.category === "gospel"); // 89 chapters
    const gospelChapters = expandChapters(gospelBooks);
    const totalDays = 30;
    for (let i = 0; i < totalDays; i++) {
      const passages = sliceForDay(gospelChapters, i, totalDays);
      days.push({
        day: i + 1,
        passages,
        summary: formatPassagesSummary(passages),
      });
    }
  }

  planCache.set(planId, days);
  return days;
}

/** Trả về ngày hiện tại trong năm (1..365) theo giờ Việt Nam */
export function getDayOfYearVN(date = new Date()): number {
  const vn = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const start = Date.UTC(vn.getUTCFullYear(), 0, 1);
  const current = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate());
  const diff = Math.floor((current - start) / (24 * 60 * 60 * 1000)) + 1;
  return Math.max(1, Math.min(365, diff));
}

/** Tính ngày đề xuất mặc định cho từng kế hoạch */
export function getRecommendedDay(planId: ReadingPlanId): number {
  const doy = getDayOfYearVN();
  if (planId === "one_year") return doy;
  if (planId === "nt_psalms_90") return ((doy - 1) % 90) + 1;
  return ((doy - 1) % 30) + 1;
}
