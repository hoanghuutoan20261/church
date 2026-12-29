import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { Post } from "@/models/Post";
import { DailyVerse } from "@/models/DailyVerse";
import { getAutoDailyVerse, formatDateToISO } from "@/lib/defaultDailyVerses";
import { getChurchAvatar } from "@/lib/churchAvatar";
import { EMPTY_BANKING_CONFIG, sanitizeBankingConfig } from "@/lib/vietnamBanks";
import { isEffectivelyLive } from "@/lib/churchStatus";
import { detectChurchProvince, VIETNAM_PROVINCES } from "@/lib/vietnamProvinces";
import {
  SITE_URL,
  buildFaqJsonLd,
  getBibleBookPath,
  getHymnPath,
  getProvincePath,
} from "@/lib/seo";
import { BIBLE_BOOKS } from "@/data/bibleBooks";
import { HYMNS_DATABASE } from "@/data/hymnsDataset";
import HomeClient, {
  ChurchItem,
  DailyVerseData,
  FeedPost,
} from "@/components/home/HomeClient";
import { BookOpen, Compass, Music2, Radio } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Hội Thánh VN — Cổng Kết Nối & Thờ Phượng Trực Tuyến Tin Lành",
  },
  description:
    "Nền tảng công nghệ độc lập kết nối các Hội Thánh Tin Lành tại Việt Nam: thờ phượng Chúa Nhật trực tuyến, video bài giảng, đọc Kinh Thánh 66 sách, Thánh Ca & Hợp Âm.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "Hội Thánh VN",
    title: "Hội Thánh VN — Cổng Kết Nối & Thờ Phượng Trực Tuyến Tin Lành",
    description:
      "Thờ phượng Chúa Nhật trực tuyến miễn phí, video bài giảng, đọc Kinh Thánh 66 sách, Thánh Ca & Hợp Âm và tìm Hội Thánh Tin Lành gần bạn.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Hội Thánh VN — Cổng Kết Nối & Thờ Phượng Trực Tuyến Tin Lành",
      },
    ],
  },
};

function formatInitialTime(dateVal?: string | Date): string {
  if (!dateVal) return "Gần đây";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "Gần đây";
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const HOME_FAQS = [
  {
    question: "Làm sao để xem lễ thờ phượng Tin Lành trực tuyến Chúa Nhật trên hoithanhvn.com?",
    answer:
      "Quý vị chỉ cần truy cập hoithanhvn.com, chọn Hội Thánh đang phát sóng trực tiếp (có huy hiệu ĐANG LIVE) hoặc vào trang riêng của Hội Thánh để tham dự phòng thờ phượng trực tuyến hoàn toàn miễn phí.",
  },
  {
    question: "Làm thế nào để tìm Hội Thánh Tin Lành gần nơi tôi ở?",
    answer:
      "Truy cập mục Bản Đồ Hội Thánh tại hoithanhvn.com/ban-do, chọn Tỉnh/Thành phố trong danh sách 63 tỉnh thành Việt Nam hoặc bấm nút Tìm Hội Thánh Gần Tôi để định vị GPS, xem giờ nhóm Chúa Nhật và mở chỉ đường Google Maps.",
  },
  {
    question: "Có thể đọc Kinh Thánh trọn bộ 1 năm và xem lời Thánh Ca có hợp âm trên web không?",
    answer:
      "Có. Nền tảng tích hợp sẵn Kế hoạch Đọc Kinh Thánh 1 năm (365 ngày) cùng 66 sách Kinh Thánh trực tuyến tại hoithanhvn.com/kinh-thanh và thư viện Thánh Ca kèm hợp âm dịch tone tại hoithanhvn.com/thanh-ca.",
  },
  {
    question: "Hội Thánh muốn tạo trang riêng và phát sóng trực tuyến có mất phí không?",
    answer:
      "Hoàn toàn miễn phí. Quản nhiệm hoặc Ban Kỹ Thuật chỉ cần bấm nút Đăng Ký Hội Thánh ở trang chủ để sở hữu ngay phòng thờ phượng trực tuyến, tường Hội Thánh, bảng cầu nguyện kín và kho bài giảng video.",
  },
];

export default async function HomePage() {
  let initialChurches: ChurchItem[] = [];
  let initialPosts: FeedPost[] = [];
  const today = new Date();
  const todayStr = formatDateToISO(today);
  const autoVerse = getAutoDailyVerse(today);
  let initialDailyVerse: DailyVerseData = {
    date: todayStr,
    verse: autoVerse.verse,
    reference: autoVerse.reference,
    topic: autoVerse.topic,
    imageUrl: autoVerse.imageUrl,
    isCustom: false,
  };

  try {
    await connectDB();

    const [churchDocs, pinnedVerse, todayCustomVerse] = await Promise.all([
      Church.find({ isActive: true, isHidden: { $ne: true } })
        .sort({ "currentService.isLive": -1, createdAt: -1 })
        .lean(),
      DailyVerse.findOne({ isPinned: true }).lean(),
      DailyVerse.findOne({ date: todayStr, isCustom: true }).lean(),
    ]);

    const activeVerse =
      (pinnedVerse && pinnedVerse.verse?.trim() ? pinnedVerse : null) ||
      (todayCustomVerse && todayCustomVerse.verse?.trim() ? todayCustomVerse : null);
    if (activeVerse) {
      initialDailyVerse = {
        date: todayStr,
        verse: activeVerse.verse,
        reference: activeVerse.reference,
        topic: activeVerse.topic || "Lời Chúa Hôm Nay",
        imageUrl: activeVerse.imageUrl || autoVerse.imageUrl,
        isCustom: true,
      };
    }

    const churchBySlug = new Map<string, any>();
    initialChurches = churchDocs.map((c: any) => {
      churchBySlug.set(c.slug, c);
      return {
        _id: c._id.toString(),
        name: c.name,
        slug: c.slug,
        denomination: c.denomination || "Hội Thánh Tin Lành Việt Nam",
        address: c.address || "Việt Nam",
        streamKey: c.streamKey || "",
        liveSchedule: c.liveSchedule || "Chúa Nhật: 08:30 - 11:00",
        worshipSchedules: Array.isArray(c.worshipSchedules)
          ? c.worshipSchedules.map((s: any, idx: number) => ({
              id: s._id ? s._id.toString() : s.id || String(idx),
              title: s.title || "Lễ Thờ Phượng",
              dayOfWeek: s.dayOfWeek || "Chúa Nhật",
              time: s.time || "09:00",
              type: s.type || "main",
              description: s.description || "",
            }))
          : undefined,
        isActive: true,
        profileConfig: c.profileConfig
          ? {
              coverImageUrl: c.profileConfig.coverImageUrl || "",
              avatarUrl: c.profileConfig.avatarUrl || "",
              slogan: c.profileConfig.slogan || "",
              about: c.profileConfig.about || "",
              leadPastor: c.profileConfig.leadPastor || "",
              googleMapUrl: c.profileConfig.googleMapUrl || "",
            }
          : undefined,
        currentService: c.currentService
          ? {
              title: c.currentService.title || "",
              speaker: c.currentService.speaker || "",
              speakerTitle: c.currentService.speakerTitle || "Diễn giả",
              scriptureReference: c.currentService.scriptureReference || "",
              welcomeMessage: c.currentService.welcomeMessage || "",
              isLive: isEffectivelyLive(c.currentService, c.updatedAt),
              viewersCount: isEffectivelyLive(c.currentService, c.updatedAt)
                ? c.currentService.viewersCount || 0
                : 0,
            }
          : undefined,
        bankingConfig: c.isReferenceListing
          ? EMPTY_BANKING_CONFIG
          : sanitizeBankingConfig(c.bankingConfig),
        isVerified: Boolean(c.isVerified),
        isReferenceListing: Boolean(c.isReferenceListing),
      };
    });

    const visibleSlugs = churchDocs.map((c: any) => c.slug);
    if (visibleSlugs.length > 0) {
      const postDocs = await Post.find({ churchSlug: { $in: visibleSlugs } })
        .sort({ isPinned: -1, createdAt: -1 })
        .limit(20)
        .lean();

      initialPosts = postDocs.map((p: any) => {
        const ch = churchBySlug.get(p.churchSlug);
        const churchName = ch?.name || p.author?.name || "Hội Thánh Tin Lành";
        let mediaType: "video" | "image" | "scripture" = "image";
        if (p.videoUrl) mediaType = "video";
        else if (p.scriptureVerse && !p.imageUrl) mediaType = "scripture";
        else if (p.imageUrl) mediaType = "image";

        return {
          id: p._id.toString(),
          churchSlug: p.churchSlug,
          churchName,
          denomination: ch?.denomination || "Hội Thánh Tin Lành Việt Nam",
          avatar: getChurchAvatar(
            churchName,
            p.churchSlug,
            ch?.profileConfig?.avatarUrl || p.author?.avatarUrl
          ),
          timeAgo: formatInitialTime(p.createdAt),
          category: p.category || "announcement",
          title: p.title || "",
          content: p.content || "",
          scriptureVerse: p.scriptureVerse || "",
          mediaType,
          mediaUrl: p.imageUrl || p.videoUrl || "",
          videoUrl: p.videoUrl || "",
          imageUrl: p.imageUrl || "",
          isLive: false,
          viewersCount: 0,
          speaker: p.author?.name || ch?.profileConfig?.leadPastor || "Mục sư Quản Nhiệm",
          amenCount: p.likesCount || 0,
          loveCount: Math.max(1, Math.floor((p.likesCount || 10) / 2)),
          shareCount: Math.max(0, Math.floor((p.likesCount || 5) / 3)),
          comments: (p.comments || []).map((cm: any, idx: number) => ({
            id: cm._id ? cm._id.toString() : `c-${idx}`,
            author: cm.authorName || "Tín Hữu",
            avatar:
              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
            content: cm.content || "",
            time: formatInitialTime(cm.createdAt),
          })),
        };
      });
    }
  } catch (err) {
    console.warn("SSR homepage data load fallback:", err);
  }

  const jsonLdChurchList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Danh Sách Hội Thánh Tin Lành Việt Nam Trực Tuyến",
    itemListElement: initialChurches.slice(0, 20).map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      url: `${SITE_URL}/${c.slug}`,
    })),
  };

  const jsonLdFaq = buildFaqJsonLd(HOME_FAQS);

  // Chỉ gắn link footer tới các tỉnh thực sự có Hội Thánh (tránh truyền link về trang noindex trống)
  const activeProvinceCodes = new Set<string>();
  for (const ch of initialChurches) {
    const prov = detectChurchProvince(ch.address, ch.name);
    if (prov) activeProvinceCodes.add(prov.code);
  }
  const featuredProvinces = VIETNAM_PROVINCES.filter((p) =>
    activeProvinceCodes.has(p.code)
  );
  const featuredBooks = BIBLE_BOOKS.filter((b) =>
    ["GEN", "PSA", "PRO", "MAT", "JHN", "ROM", "REV"].includes(b.id)
  );
  const featuredHymns = HYMNS_DATABASE.slice(0, 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdChurchList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />

      <HomeClient
        initialChurches={initialChurches}
        initialPosts={initialPosts}
        initialDailyVerse={initialDailyVerse}
      />

      {/* SSR Internal-Link Directory Footer (helpful for believers + strong SEO crawl hub) */}
      <footer className="bg-sanctuary-950 border-t border-white/[0.08] py-10 px-4 sm:px-6 pb-24 md:pb-10 font-sans">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          {/* Col 1: Core Hubs */}
          <div className="space-y-2.5">
            <h2 className="font-serif font-bold text-sm text-gold-400 flex items-center gap-1.5">
              <Radio className="w-4 h-4" />
              <span>Hội Thánh VN (hoithanhvn.com)</span>
            </h2>
            <p className="text-sanctuary-400 leading-relaxed">
              Nền tảng công nghệ độc lập, miễn phí hỗ trợ các Hội Thánh Tin Lành thuộc mọi
              hệ phái tại Việt Nam thờ phượng trực tuyến, học Kinh Thánh và kết nối mục vụ.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/gioi-thieu"
                className="px-2.5 py-1 rounded-lg bg-sanctuary-900 border border-gold-400/30 text-gold-400 hover:bg-sanctuary-850 transition-colors font-medium"
              >
                Giới Thiệu &amp; Minh Bạch
              </Link>
              <Link
                href="/ban-do"
                className="px-2.5 py-1 rounded-lg bg-sanctuary-900 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 transition-colors"
              >
                Bản Đồ Hội Thánh
              </Link>
              <Link
                href="/kinh-thanh"
                className="px-2.5 py-1 rounded-lg bg-sanctuary-900 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 transition-colors"
              >
                Kinh Thánh 66 Sách
              </Link>
              <Link
                href="/thanh-ca"
                className="px-2.5 py-1 rounded-lg bg-sanctuary-900 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 transition-colors"
              >
                Thánh Ca &amp; Hợp Âm
              </Link>
            </div>
          </div>

          {/* Col 2: Hội Thánh Theo Tỉnh/Thành */}
          <div className="space-y-2.5">
            <h3 className="font-serif font-bold text-sm text-sanctuary-100 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-gold-400" />
              <span>Khu Vực Đã Kết Nối</span>
            </h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sanctuary-400">
              {featuredProvinces.map((p) => (
                <li key={p.code}>
                  <Link
                    href={getProvincePath(p)}
                    className="hover:text-gold-400 hover:underline transition-colors"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/ban-do"
              className="inline-block text-gold-400 hover:underline font-medium pt-0.5"
            >
              Mở Bản Đồ Tìm Hội Thánh Gần Tôi →
            </Link>
          </div>

          {/* Col 3: Kinh Thánh Trực Tuyến */}
          <div className="space-y-2.5">
            <h3 className="font-serif font-bold text-sm text-sanctuary-100 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-gold-400" />
              <span>Kinh Thánh Đọc Nhiều</span>
            </h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sanctuary-400">
              {featuredBooks.map((b) => (
                <li key={b.id}>
                  <Link
                    href={getBibleBookPath(b)}
                    className="hover:text-gold-400 hover:underline transition-colors"
                  >
                    Sách {b.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/kinh-thanh"
              className="inline-block text-gold-400 hover:underline font-medium pt-0.5"
            >
              Mở đủ 66 Sách Kinh Thánh →
            </Link>
          </div>

          {/* Col 4: Thánh Ca & Hợp Âm */}
          <div className="space-y-2.5">
            <h3 className="font-serif font-bold text-sm text-sanctuary-100 flex items-center gap-1.5">
              <Music2 className="w-4 h-4 text-gold-400" />
              <span>Thánh Ca &amp; Hợp Âm Tiêu Biểu</span>
            </h3>
            <ul className="space-y-1.5 text-sanctuary-400">
              {featuredHymns.map((h) => (
                <li key={h.id}>
                  <Link
                    href={getHymnPath(h.id)}
                    className="hover:text-gold-400 hover:underline transition-colors line-clamp-1"
                  >
                    {h.number ? `TC ${h.number}: ` : ""}
                    {h.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/thanh-ca"
              className="inline-block text-gold-400 hover:underline font-medium pt-0.5"
            >
              Xem thư viện Thánh Ca →
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
