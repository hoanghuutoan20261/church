import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Compass, MapPin } from "lucide-react";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import {
  ChurchMapDirectory,
  DirectoryChurch,
} from "@/components/churches/ChurchMapDirectory";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  VIETNAM_PROVINCES,
  VietnamRegion,
  detectChurchProvince,
} from "@/lib/vietnamProvinces";
import { isEffectivelyLive } from "@/lib/churchStatus";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  getProvincePath,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bản Đồ Hội Thánh Tin Lành Gần Tôi — 63 Tỉnh Thành",
  description:
    "Tìm Hội Thánh Tin Lành gần bạn trên bản đồ tương tác 63 Tỉnh/Thành phố Việt Nam hoặc định vị GPS. Xem giờ thờ phượng Chúa Nhật, địa chỉ và chỉ đường Google Maps.",
  keywords: [
    "hội thánh tin lành gần đây",
    "bản đồ hội thánh tin lành việt nam",
    "nhà thờ tin lành gần tôi",
    "danh bạ hội thánh tin lành 63 tỉnh thành",
    "giờ nhóm chúa nhật tin lành",
  ],
  alternates: {
    canonical: `${SITE_URL}/ban-do`,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/ban-do`,
    siteName: "Hội Thánh Tin Lành Việt Nam",
    title: "Bản Đồ Hội Thánh Tin Lành Gần Tôi — 63 Tỉnh Thành",
    description:
      "Bản đồ tương tác tìm Hội Thánh Tin Lành gần bạn theo GPS hoặc 63 Tỉnh/Thành phố, kèm giờ nhóm Chúa Nhật và chỉ đường Google Maps.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

const REGION_ORDER: VietnamRegion[] = [
  "Miền Bắc",
  "Miền Trung",
  "Tây Nguyên",
  "Miền Nam",
];

export default async function ChurchMapPage() {
  await connectDB();
  const docs = await Church.find({ isActive: true, isHidden: { $ne: true } })
    .sort({ "currentService.isLive": -1, createdAt: -1 })
    .lean();

  const provinceCounts = new Map<string, number>();

  const churches: DirectoryChurch[] = docs.map((c: any) => {
    const prov = detectChurchProvince(c.address, c.name);
    if (prov) {
      provinceCounts.set(prov.code, (provinceCounts.get(prov.code) || 0) + 1);
    }
    return {
      _id: c._id.toString(),
      name: c.name,
      slug: c.slug,
      denomination: c.denomination,
      address: c.address,
      liveSchedule: c.liveSchedule,
      profileConfig: c.profileConfig
        ? {
            coverImageUrl: c.profileConfig.coverImageUrl,
            avatarUrl: c.profileConfig.avatarUrl,
            leadPastor: c.profileConfig.leadPastor,
            googleMapUrl: c.profileConfig.googleMapUrl,
            slogan: c.profileConfig.slogan,
          }
        : undefined,
      currentService: c.currentService
        ? {
            title: c.currentService.title,
            isLive: isEffectivelyLive(c.currentService, c.updatedAt),
            viewersCount: isEffectivelyLive(c.currentService, c.updatedAt)
              ? c.currentService.viewersCount || 0
              : 0,
          }
        : undefined,
      isVerified: Boolean(c.isVerified),
      isReferenceListing: Boolean(c.isReferenceListing),
    };
  });

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Bản Đồ Hội Thánh", url: "/ban-do" },
  ]);

  const jsonLdList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Danh Bạ Hội Thánh Tin Lành Việt Nam",
    itemListElement: churches.slice(0, 30).map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      url: `${SITE_URL}/${c.slug}`,
    })),
  };

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdList) }}
      />

      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Trang Chủ"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-4 h-4 text-gold-400 shrink-0" />
            <h1 className="font-serif text-sm sm:text-base font-bold text-sanctuary-100 truncate">
              Bản Đồ Hội Thánh Tin Lành Việt Nam
            </h1>
          </div>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 space-y-8">
        <ChurchMapDirectory churches={churches} />

        {/* SSR 63 Provinces Directory (strong local SEO internal linking hub) */}
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-5 shadow-xl">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider font-serif font-bold text-gold-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Danh Bạ Địa Phương Toàn Quốc</span>
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-sanctuary-100">
              Tìm Hội Thánh Tin Lành Theo 63 Tỉnh / Thành Phố
            </h2>
            <p className="text-xs text-sanctuary-400">
              Chọn Tỉnh/Thành phố để xem địa chỉ, giờ thờ phượng Chúa Nhật và các Hội
              Thánh lân cận gần nhất trong khu vực.
            </p>
          </div>

          <div className="space-y-5">
            {REGION_ORDER.map((region) => {
              const items = VIETNAM_PROVINCES.filter((p) => p.region === region);
              return (
                <div key={region} className="space-y-2">
                  <h3 className="font-serif text-sm font-bold text-gold-400 border-b border-white/[0.06] pb-1">
                    {region} ({items.length} tỉnh/thành)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                    {items.map((p) => {
                      const count = provinceCounts.get(p.code) || 0;
                      return (
                        <Link
                          key={p.code}
                          href={getProvincePath(p)}
                          rel={count === 0 ? "nofollow" : undefined}
                          className="px-3 py-2 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.06] hover:border-gold-400/40 transition-colors flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-sanctuary-100 truncate font-medium">
                            {p.name}
                          </span>
                          {count > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-gold-400/20 text-gold-400 shrink-0">
                              {count}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
