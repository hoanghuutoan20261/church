import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { Post } from "@/models/Post";
import { SanctuaryClient } from "./SanctuaryClient";
import { CurrentChurchInfo } from "@/context/WorshipContext";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Church as ChurchIcon,
  HelpCircle,
  MapPin,
  Music2,
  Newspaper,
  Video,
} from "lucide-react";
import { buildHlsStreamUrl } from "@/lib/streamConfig";
import { EMPTY_BANKING_CONFIG, sanitizeBankingConfig } from "@/lib/vietnamBanks";
import { isEffectivelyLive } from "@/lib/churchStatus";
import { detectChurchProvince } from "@/lib/vietnamProvinces";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildChurchJsonLd,
  getNextSundayIsoVn,
  getPostPath,
  getProvincePath,
  truncateSeoText,
} from "@/lib/seo";

interface PageProps {
  params: {
    churchSlug: string;
  };
  searchParams?: {
    view?: string;
  };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = params.churchSlug.toLowerCase().trim();
  const canonicalUrl = `${SITE_URL}/${slug}`;

  try {
    await connectDB();
    const church = await Church.findOne({ slug }).lean();

    if (!church || church.isActive === false) {
      return {
        title: church?.isActive === false ? "Hội Thánh Đang Tạm Khóa" : "Không Tìm Thấy Hội Thánh",
        robots: { index: false, follow: false },
      };
    }

    const province = detectChurchProvince(church.address, church.name);
    const shortTitle = truncateSeoText(
      `${church.name} — Giờ Nhóm & Thờ Phượng Trực Tuyến`,
      60
    );
    const scheduleText = church.liveSchedule || "Chúa Nhật hằng tuần";
    const addressText = church.address || province?.name || "Việt Nam";
    const description = truncateSeoText(
      church.profileConfig?.about
        ? `${church.name} (${addressText}). Giờ nhóm: ${scheduleText}. ${church.profileConfig.about}`
        : `${church.name} tại ${addressText}. Giờ thờ phượng: ${scheduleText}. Xem lễ trực tiếp, video bài giảng, lịch sinh hoạt và gửi cầu nguyện miễn phí.`,
      160
    );
    const imageUrl =
      church.profileConfig?.coverImageUrl ||
      church.profileConfig?.avatarUrl ||
      `${SITE_URL}/opengraph-image`;

    return {
      title: { absolute: shortTitle },
      description,
      ...(church.isHidden
        ? { robots: { index: false, follow: false } }
        : {}),
      keywords: [
        church.name,
        `hội thánh ${church.name}`,
        `nhà thờ tin lành ${province?.name || addressText}`,
        `giờ nhóm ${church.name}`,
        church.address || "Việt Nam",
        "thờ phượng trực tuyến",
        "bài giảng tin lành",
      ],
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: canonicalUrl,
        siteName: "Hội Thánh Tin Lành Việt Nam",
        title: shortTitle,
        description,
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: `Hình ảnh ${church.name}`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: shortTitle,
        description,
        images: [imageUrl],
      },
    };
  } catch {
    return {
      title: "Thờ Phượng Trực Tuyến",
    };
  }
}

export default async function ChurchSanctuaryPage({ params, searchParams }: PageProps) {
  const slug = params.churchSlug.toLowerCase().trim();

  await connectDB();
  const rawChurchDoc = await Church.findOne({ slug }).lean();
  if (!rawChurchDoc) {
    notFound();
  }
  const isLocked = rawChurchDoc.isActive === false;
  const churchDoc = !isLocked ? rawChurchDoc : null;

  if (!churchDoc) {
    return (
      <div className="min-h-screen bg-sanctuary-950 text-sanctuary-100 flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        <div className="w-16 h-16 rounded-full bg-sanctuary-850 border border-gold-400/30 flex items-center justify-center text-gold-400 mb-5 shadow-candle">
          <ChurchIcon className="w-8 h-8" />
        </div>

        <span className="text-[11px] uppercase tracking-widest text-gold-400 font-serif font-semibold mb-2">
          Thông Báo Mục Vụ
        </span>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100 max-w-md leading-tight mb-3">
          {isLocked ? "Hội Thánh Hiện Đang Tạm Khóa" : "Không Tìm Thấy Phòng Thờ Phượng"}
        </h1>

        <p className="text-xs sm:text-sm text-sanctuary-300 max-w-md leading-relaxed mb-6 font-sans">
          {isLocked ? (
            <>
              Trang Hội Thánh{" "}
              <strong className="text-sanctuary-100">{rawChurchDoc?.name}</strong> hiện đang tạm
              ngưng hoạt động bởi Ban Quản Trị hệ thống.
              {rawChurchDoc?.lockReason ? (
                <span className="block mt-2 text-gold-300 font-serif italic">
                  Lý do: {rawChurchDoc.lockReason}
                </span>
              ) : null}
            </>
          ) : (
            <>
              Hội Thánh với mã định danh{" "}
              <code className="text-gold-300 font-mono bg-sanctuary-850 px-2 py-0.5 rounded border border-white/10">
                /{slug}
              </code>{" "}
              hiện chưa được đăng ký trên hệ thống hoặc đã tạm dừng chương trình trực tuyến.
            </>
          )}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-gold-400 hover:bg-gold-500 text-sanctuary-950 font-serif font-semibold text-xs sm:text-sm transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về Cổng Kết Nối Các Hội Thánh</span>
          </Link>
        </div>

        <div className="mt-12 text-[11px] text-sanctuary-500 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Nếu quý vị là quản nhiệm Hội Thánh, vui lòng liên hệ Ban Kỹ Thuật để đăng ký.</span>
        </div>
      </div>
    );
  }

  const effectiveLive = isEffectivelyLive(churchDoc.currentService, churchDoc.updatedAt);

  // Map database document to clean client-ready format
  const churchData: CurrentChurchInfo = {
    _id: (churchDoc._id as any).toString(),
    name: churchDoc.name,
    slug: churchDoc.slug,
    denomination: churchDoc.denomination || "Tin Lành Việt Nam",
    address: churchDoc.address || "Việt Nam",
    streamKey: churchDoc.streamKey,
    streamType: (churchDoc as any).streamType || "youtube",
    streamUrl:
      (churchDoc as any).streamUrl?.trim() ||
      buildHlsStreamUrl(churchDoc.streamKey),
    themeConfig: churchDoc.themeConfig,
    // Không dùng ngân hàng mặc định; và ẩn hoàn toàn VietQR với điểm nhóm "Thông tin tham khảo" chưa xác minh
    bankingConfig: churchDoc.isReferenceListing
      ? EMPTY_BANKING_CONFIG
      : sanitizeBankingConfig(churchDoc.bankingConfig),
    isVerified: Boolean(churchDoc.isVerified),
    isReferenceListing: Boolean(churchDoc.isReferenceListing),
    profileConfig: churchDoc.profileConfig,
    liveSchedule: churchDoc.liveSchedule || "Chúa Nhật, 09:00 - 11:15",
    worshipSchedules: churchDoc.worshipSchedules && churchDoc.worshipSchedules.length > 0
      ? (churchDoc.worshipSchedules as any[]).map((s) => ({
          id: s._id ? s._id.toString() : s.id,
          title: s.title || "Lễ Thờ Phượng",
          dayOfWeek: s.dayOfWeek || "Chúa Nhật",
          time: s.time || "09:00",
          type: s.type || "main",
          description: s.description || "",
        }))
      : undefined,
    currentService: churchDoc.currentService
      ? {
          title: churchDoc.currentService.title,
          speaker: churchDoc.currentService.speaker,
          speakerTitle: churchDoc.currentService.speakerTitle || "Diễn giả",
          scriptureReference: churchDoc.currentService.scriptureReference,
          welcomeMessage: churchDoc.currentService.welcomeMessage,
          isLive: effectiveLive,
          viewersCount: effectiveLive ? churchDoc.currentService.viewersCount || 0 : 0,
          stages:
            Array.isArray(churchDoc.currentService.stages) &&
            churchDoc.currentService.stages.length > 0
              ? churchDoc.currentService.stages.map((st: any, idx: number) => ({
                  id: st.id || String(idx + 1),
                  name: st.name || `Tiết mục ${idx + 1}`,
                  time: st.time || "09:00",
                  status: st.status || "upcoming",
                }))
              : undefined,
        }
      : undefined,
  };

  const initialView = searchParams?.view === "wall" ? "wall" : "sanctuary";
  const province = detectChurchProvince(churchDoc.address, churchDoc.name);

  // Fetch latest 6 published posts on server for rich SSR content & internal links
  const recentPosts = await Post.find({ churchSlug: churchDoc.slug })
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(6)
    .select("_id title category content videoUrl scriptureVerse createdAt")
    .lean();

  const jsonLdChurch = buildChurchJsonLd(churchDoc as any);

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Bản Đồ Hội Thánh", url: "/ban-do" },
    ...(province
      ? [{ name: province.name, url: getProvincePath(province) }]
      : []),
    { name: churchDoc.name, url: `/${churchDoc.slug}` },
  ]);

  const jsonLdWorshipEvent = {
    "@context": "https://schema.org",
    "@type": "Event",
    name:
      churchDoc.currentService?.title ||
      `Lễ Thờ Phượng Chúa Nhật — ${churchDoc.name}`,
    startDate: getNextSundayIsoVn(),
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    location: [
      {
        "@type": "VirtualLocation",
        url: `${SITE_URL}/${churchDoc.slug}`,
      },
      {
        "@type": "Place",
        name: churchDoc.name,
        address: {
          "@type": "PostalAddress",
          streetAddress: churchDoc.address || "Việt Nam",
          addressRegion: province?.name || "Việt Nam",
          addressCountry: "VN",
        },
      },
    ],
    organizer: {
      "@type": "Organization",
      name: churchDoc.name,
      url: `${SITE_URL}/${churchDoc.slug}`,
    },
    description: `Thờ phượng Chúa Nhật tại ${churchDoc.name} (${churchDoc.liveSchedule || "Chúa Nhật hằng tuần"}).`,
  };

  const jsonLdBroadcast = effectiveLive
    ? {
        "@context": "https://schema.org",
        "@type": "BroadcastEvent",
        name:
          churchDoc.currentService?.title ||
          `Lễ Thờ Phượng Trực Tuyến — ${churchDoc.name}`,
        isLiveBroadcast: true,
        videoFormat: "HD",
        startDate: new Date().toISOString(),
        location: {
          "@type": "VirtualLocation",
          url: `${SITE_URL}/${churchDoc.slug}`,
        },
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdChurch) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWorshipEvent) }}
      />
      {jsonLdBroadcast && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBroadcast) }}
        />
      )}
      <SanctuaryClient church={churchData} initialView={initialView} />

      {/* SSR Church Directory & Latest Sermons Footer (helps visitors & Googlebot index rich church content) */}
      <section className="bg-sanctuary-950 border-t border-white/[0.06] py-8 px-4 sm:px-6 font-sans">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <nav aria-label="Breadcrumb" className="text-[11px] text-sanctuary-400 flex flex-wrap items-center gap-1.5">
                <Link href="/" className="hover:text-gold-400 hover:underline">
                  Trang Chủ
                </Link>
                <span>/</span>
                <Link href="/ban-do" className="hover:text-gold-400 hover:underline">
                  Bản Đồ Hội Thánh
                </Link>
                {province && (
                  <>
                    <span>/</span>
                    <Link
                      href={getProvincePath(province)}
                      className="hover:text-gold-400 hover:underline"
                    >
                      {province.name}
                    </Link>
                  </>
                )}
                <span>/</span>
                <span className="text-sanctuary-200 font-medium">{churchDoc.name}</span>
              </nav>
              <h2 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100">
                Thông Tin &amp; Bài Giảng Mới Nhất — {churchDoc.name}
              </h2>
              <p className="text-xs text-sanctuary-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gold-400" />
                  {churchDoc.address || "Việt Nam"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-gold-400" />
                  {churchDoc.liveSchedule || "Chúa Nhật hằng tuần"}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {province && (
                <Link
                  href={getProvincePath(province)}
                  className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 transition-colors"
                >
                  Hội Thánh tại {province.name}
                </Link>
              )}
              <Link
                href="/kinh-thanh"
                className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-gold-400" />
                <span>Đọc Kinh Thánh</span>
              </Link>
              <Link
                href="/thanh-ca"
                className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1 transition-colors"
              >
                <Music2 className="w-3.5 h-3.5 text-gold-400" />
                <span>Thánh Ca &amp; Hợp Âm</span>
              </Link>
            </div>
          </div>

          {recentPosts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentPosts.map((p: any) => (
                <Link
                  key={p._id.toString()}
                  href={getPostPath(p._id.toString())}
                  className="p-3.5 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.06] hover:border-gold-400/40 transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-gold-400 font-serif font-semibold">
                      {p.videoUrl ? (
                        <Video className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Newspaper className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {p.videoUrl
                          ? "Video Bài Giảng"
                          : p.category === "sermon"
                          ? "Bài Giảng"
                          : p.category === "scripture"
                          ? "Lời Chúa"
                          : "Thông Báo Mục Vụ"}
                      </span>
                    </div>
                    <h3 className="font-serif text-sm font-bold text-sanctuary-100 line-clamp-2">
                      {p.title || truncateSeoText(p.content || "", 70)}
                    </h3>
                    {p.content && (
                      <p className="text-xs text-sanctuary-400 line-clamp-2">
                        {p.content}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-gold-400 font-medium">
                    Đọc chi tiết →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
