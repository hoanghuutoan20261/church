import { BIBLE_BOOKS, BibleBook } from "@/data/bibleBooks";
import {
  VIETNAM_PROVINCES,
  VietnamProvince,
  detectChurchProvince,
} from "@/lib/vietnamProvinces";

export const SITE_URL = "https://hoithanhvn.com";
export const SITE_NAME = "Hội Thánh Tin Lành Việt Nam";
export const SITE_SHORT_NAME = "Hội Thánh VN";

/**
 * Chuyển chuỗi tiếng Việt sang slug URL chuẩn SEO không dấu.
 */
export function slugifyVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Cắt chuỗi gọn gàng tại ranh giới từ để tối ưu hiển thị Title / Meta Description trên Google */
export function truncateSeoText(text: string, maxLength: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim() + "…";
}

// === BIBLE BOOK SLUGS ===

export function getBibleBookSlug(book: Pick<BibleBook, "name">): string {
  return slugifyVietnamese(book.name);
}

export function findBibleBookBySlug(slug: string): BibleBook | undefined {
  const clean = slugifyVietnamese(decodeURIComponent(slug || ""));
  if (!clean) return undefined;
  return BIBLE_BOOKS.find(
    (b) =>
      getBibleBookSlug(b) === clean ||
      b.id.toLowerCase() === clean ||
      slugifyVietnamese(b.englishName) === clean
  );
}

// === VIETNAM PROVINCE SLUGS ===

export function getProvinceSlug(province: Pick<VietnamProvince, "name">): string {
  return slugifyVietnamese(province.name);
}

export function findProvinceBySlug(slug: string): VietnamProvince | undefined {
  const clean = slugifyVietnamese(decodeURIComponent(slug || ""));
  if (!clean) return undefined;
  return VIETNAM_PROVINCES.find(
    (p) => getProvinceSlug(p) === clean || p.code.toLowerCase() === clean
  );
}

// === URL BUILDERS ===

export function getPostPath(postId: string): string {
  return `/bai-viet/${postId}`;
}

export function getHymnPath(hymnId: string): string {
  return `/thanh-ca/${hymnId}`;
}

export function getBibleBookPath(book: Pick<BibleBook, "name">): string {
  return `/kinh-thanh/${getBibleBookSlug(book)}`;
}

export function getProvincePath(province: Pick<VietnamProvince, "name">): string {
  return `/ban-do/${getProvinceSlug(province)}`;
}

// === JSON-LD STRUCTURED DATA HELPERS ===

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildChurchJsonLd(church: {
  name: string;
  slug: string;
  denomination?: string;
  address?: string;
  liveSchedule?: string;
  profileConfig?: {
    about?: string;
    contactPhone?: string;
    contactEmail?: string;
    coverImageUrl?: string;
    avatarUrl?: string;
    googleMapUrl?: string;
    leadPastor?: string;
  };
}) {
  const province = detectChurchProvince(church.address, church.name);
  const url = `${SITE_URL}/${church.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    name: church.name,
    description:
      church.profileConfig?.about ||
      `${church.name} (${church.denomination || "Hội Thánh Tin Lành Việt Nam"}) tại ${church.address || "Việt Nam"}. Lịch thờ phượng: ${church.liveSchedule || "Chúa Nhật hằng tuần"}.`,
    url,
    address: {
      "@type": "PostalAddress",
      streetAddress: church.address || "Việt Nam",
      addressRegion: province?.name || "Việt Nam",
      addressCountry: "VN",
    },
    ...(province
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: province.lat,
            longitude: province.lng,
          },
        }
      : {}),
    telephone: church.profileConfig?.contactPhone || undefined,
    email: church.profileConfig?.contactEmail || undefined,
    image:
      church.profileConfig?.coverImageUrl ||
      church.profileConfig?.avatarUrl ||
      `${SITE_URL}/opengraph-image`,
    hasMap: church.profileConfig?.googleMapUrl || undefined,
  };
}

/** Trả về mốc Chúa Nhật kế tiếp (09:00 giờ VN) cho Schema Event */
export function getNextSundayIsoVn(): string {
  const nowVn = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const day = nowVn.getUTCDay();
  const daysToAdd = day === 0 && nowVn.getUTCHours() < 11 ? 0 : (7 - day) % 7 || 7;
  const target = new Date(
    Date.UTC(
      nowVn.getUTCFullYear(),
      nowVn.getUTCMonth(),
      nowVn.getUTCDate() + daysToAdd,
      9,
      0,
      0
    )
  );
  const y = target.getUTCFullYear();
  const m = String(target.getUTCMonth() + 1).padStart(2, "0");
  const d = String(target.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}T09:00:00+07:00`;
}
