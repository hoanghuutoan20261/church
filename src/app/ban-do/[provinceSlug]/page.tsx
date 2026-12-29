import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Calendar,
  Church as ChurchIcon,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Radio,
  User,
} from "lucide-react";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { getChurchAvatar } from "@/lib/churchAvatar";
import { getChurchGoogleMapsUrl } from "@/lib/mapUtils";
import {
  VIETNAM_PROVINCES,
  detectChurchProvince,
  formatDistanceKm,
  haversineDistanceKm,
} from "@/lib/vietnamProvinces";
import { isEffectivelyLive } from "@/lib/churchStatus";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ChurchFollowButton } from "@/components/common/ChurchFollowButton";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  findProvinceBySlug,
  getProvincePath,
  truncateSeoText,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    provinceSlug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const province = findProvinceBySlug(params.provinceSlug);
  if (!province) {
    return {
      title: "Không Tìm Thấy Khu Vực",
      robots: { index: false, follow: false },
    };
  }

  // Chống lỗi Thin Content / Doorway Pages: chỉ cho Google index tỉnh đã có >= 1 Hội Thánh thực tế
  let inProvinceCount = 0;
  try {
    await connectDB();
    const activeChurches = await Church.find({
      isActive: true,
      isHidden: { $ne: true },
    })
      .select("name address")
      .lean();
    inProvinceCount = activeChurches.filter(
      (c: any) => detectChurchProvince(c.address, c.name)?.code === province.code
    ).length;
  } catch {
    inProvinceCount = 0;
  }

  const canonicalUrl = `${SITE_URL}${getProvincePath(province)}`;
  const title = truncateSeoText(
    `Hội Thánh Tin Lành Tại ${province.name} — Địa Chỉ & Giờ Nhóm`,
    60
  );
  const description = truncateSeoText(
    inProvinceCount > 0
      ? `Danh bạ ${inProvinceCount} Hội Thánh Tin Lành tại ${province.name} (${province.region}). Xem địa chỉ, giờ thờ phượng Chúa Nhật, phát sóng trực tuyến & chỉ đường Google Maps.`
      : `Tra cứu Hội Thánh Tin Lành khu vực ${province.name} (${province.region}) và các Hội Thánh lân cận đang thờ phượng trực tuyến trên Hội Thánh VN.`,
    160
  );

  return {
    title: { absolute: title },
    description,
    robots:
      inProvinceCount > 0
        ? { index: true, follow: true }
        : { index: false, follow: true },
    keywords: [
      `hội thánh tin lành ${province.name}`,
      `nhà thờ tin lành ${province.name}`,
      `hội thánh tại ${province.name}`,
      `giờ nhóm tin lành ${province.name}`,
      `thờ phượng trực tuyến ${province.region}`,
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: canonicalUrl,
      siteName: "Hội Thánh VN",
      title,
      description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}

export default async function ProvinceChurchesPage({ params }: PageProps) {
  const province = findProvinceBySlug(params.provinceSlug);
  if (!province) {
    notFound();
  }

  await connectDB();
  const docs = await Church.find({ isActive: true, isHidden: { $ne: true } })
    .sort({ "currentService.isLive": -1, createdAt: -1 })
    .lean();

  const enriched = docs.map((c: any) => {
    const detected = detectChurchProvince(c.address, c.name);
    const distKm = detected
      ? haversineDistanceKm(province.lat, province.lng, detected.lat, detected.lng)
      : 9999;
    return {
      id: c._id.toString(),
      name: c.name as string,
      slug: c.slug as string,
      denomination: (c.denomination || "Hội Thánh Tin Lành Việt Nam") as string,
      address: (c.address || "Việt Nam") as string,
      liveSchedule: (c.liveSchedule || "Chúa Nhật hằng tuần") as string,
      leadPastor: (c.profileConfig?.leadPastor || "Mục sư Quản Nhiệm") as string,
      avatarUrl: getChurchAvatar(c.name, c.slug, c.profileConfig?.avatarUrl),
      googleMapUrl: c.profileConfig?.googleMapUrl || "",
      isLive: isEffectivelyLive(c.currentService, c.updatedAt),
      isVerified: Boolean(c.isVerified),
      isReferenceListing: Boolean(c.isReferenceListing),
      detectedProvince: detected,
      distKm,
    };
  });

  const inProvince = enriched.filter((c) => c.detectedProvince?.code === province.code);
  const nearbyChurches = enriched
    .filter((c) => c.detectedProvince?.code !== province.code)
    .sort((a, b) => a.distKm - b.distKm)
    .slice(0, 6);

  const neighboringProvinces = VIETNAM_PROVINCES.filter(
    (p) => p.region === province.region && p.code !== province.code
  ).slice(0, 12);

  const canonicalUrl = `${SITE_URL}${getProvincePath(province)}`;
  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Bản Đồ Hội Thánh", url: "/ban-do" },
    { name: province.name, url: getProvincePath(province) },
  ]);

  const jsonLdList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Hội Thánh Tin Lành Tại ${province.name}`,
    url: canonicalUrl,
    itemListElement: (inProvince.length > 0 ? inProvince : nearbyChurches).map(
      (c, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: c.name,
        url: `${SITE_URL}/${c.slug}`,
      })
    ),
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
            href="/ban-do"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Bản Đồ Toàn Quốc"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-sanctuary-400 flex items-center gap-1.5 truncate"
          >
            <Link href="/" className="hover:text-gold-400 hover:underline">
              Trang Chủ
            </Link>
            <span>/</span>
            <Link href="/ban-do" className="hover:text-gold-400 hover:underline">
              Bản Đồ
            </Link>
            <span>/</span>
            <span className="text-sanctuary-100 font-medium truncate">
              {province.name}
            </span>
          </nav>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 space-y-7">
        {/* Hero Intro */}
        <section className="p-5 sm:p-6 rounded-2xl bg-sanctuary-950 border border-gold-400/25 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-gold-400/15 text-gold-400 border border-gold-400/35 font-serif font-semibold">
              {province.region}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-sanctuary-900 text-sanctuary-300 border border-white/[0.08]">
              {inProvince.length} Hội Thánh đã kết nối tại địa phương
            </span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100">
            Hội Thánh Tin Lành Tại {province.name}
          </h1>

          <p className="text-xs sm:text-sm text-sanctuary-300 leading-relaxed max-w-3xl">
            Tra cứu địa chỉ, giờ thờ phượng Chúa Nhật, phòng nhóm trực tuyến và chỉ
            đường Google Maps của các Hội Thánh Tin Lành tại{" "}
            <strong>{province.name}</strong> ({province.region}).
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/ban-do"
              className="px-3.5 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Mở Bản Đồ GPS Tương Tác</span>
            </Link>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 hover:text-gold-400 font-serif text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <ChurchIcon className="w-3.5 h-3.5 text-gold-400" />
              <span>Đăng Ký Hội Thánh Tại {province.name}</span>
            </Link>
          </div>
        </section>

        {/* Churches in This Province */}
        <section className="space-y-4">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-sanctuary-100">
            Các Hội Thánh Tại {province.name} ({inProvince.length})
          </h2>

          {inProvince.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inProvince.map((c) => (
                <div
                  key={c.id}
                  className="p-4 sm:p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] hover:border-gold-400/40 transition-all flex flex-col justify-between gap-4 shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.avatarUrl}
                        alt={c.name}
                        className="w-12 h-12 rounded-xl object-cover border border-gold-400/50 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/${c.slug}?view=wall`}
                            className="font-serif text-base font-bold text-sanctuary-100 hover:text-gold-400 transition-colors"
                          >
                            {c.name}
                          </Link>
                          {c.isLive && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                              ĐANG LIVE
                            </span>
                          )}
                          {c.isVerified && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
                              Đã xác minh
                            </span>
                          )}
                          {c.isReferenceListing && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/35">
                              Thông tin tham khảo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gold-400 font-serif">{c.denomination}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-sanctuary-300">
                      <p className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                        <span>{c.leadPastor}</span>
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                        <span>{c.address}</span>
                      </p>
                      <p className="flex items-start gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                        <span>{c.liveSchedule}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06]">
                    <Link
                      href={`/${c.slug}?view=sanctuary`}
                      className={`flex-1 py-2 px-3 rounded-xl font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors ${
                        c.isLive
                          ? "bg-red-600 hover:bg-red-500 text-white"
                          : "bg-gold-400 hover:bg-gold-500 text-stone-950"
                      }`}
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>{c.isLive ? "Xem Trực Tiếp" : "Phòng Thờ Phượng"}</span>
                    </Link>
                    <Link
                      href={`/${c.slug}?view=wall`}
                      className="py-2 px-3 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-xs text-sanctuary-200 font-serif transition-colors"
                    >
                      Tường HT
                    </Link>
                    <a
                      href={getChurchGoogleMapsUrl(c.address, c.name, c.googleMapUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-2.5 rounded-xl bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-xs text-sanctuary-300 hover:text-gold-400 inline-flex items-center gap-1 transition-colors"
                      title="Mở chỉ đường Google Maps"
                    >
                      <Navigation className="w-3.5 h-3.5 text-gold-400" />
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <ChurchFollowButton
                      churchSlug={c.slug}
                      churchName={c.name}
                      address={c.address}
                      liveSchedule={c.liveSchedule}
                      variant="compact"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-2.5 text-sm">
              <p className="font-serif font-bold text-sanctuary-100">
                Chưa có Hội Thánh địa phương tại {province.name} đăng ký trên cổng trực tuyến
              </p>
              <p className="text-xs text-sanctuary-400 leading-relaxed">
                Quý Mục sư / Quản nhiệm tại {province.name} có thể đăng ký miễn phí trang
                Hội Thánh ngay tại Trang Chủ. Trong lúc chờ cập nhật, quý tín hữu có thể
                hiệp ý thờ phượng trực tuyến cùng các Hội Thánh lân cận gần nhất bên dưới.
              </p>
            </div>
          )}
        </section>

        {/* Nearby Churches in Region / Country */}
        {nearbyChurches.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-lg font-bold text-sanctuary-100">
              Hội Thánh Lân Cận &amp; Thờ Phượng Trực Tuyến Gần {province.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {nearbyChurches.map((c) => (
                <Link
                  key={c.id}
                  href={`/${c.slug}?view=wall`}
                  className="p-4 rounded-xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-serif font-semibold text-gold-400 truncate">
                      {c.detectedProvince?.name || "Việt Nam"}
                    </span>
                    {c.distKm < 5000 && (
                      <span className="text-[10px] font-mono text-sanctuary-400 shrink-0">
                        ~{formatDistanceKm(c.distKm)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif font-bold text-sm text-sanctuary-100 line-clamp-1">
                    {c.name}
                  </h3>
                  <p className="text-xs text-sanctuary-400 line-clamp-1">{c.address}</p>
                  <p className="text-[11px] text-sanctuary-500 line-clamp-1">
                    {c.liveSchedule}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Neighboring Provinces Links */}
        {neighboringProvinces.length > 0 && (
          <section className="p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-3">
            <h2 className="font-serif text-sm font-bold text-gold-400">
              Các Tỉnh / Thành Khác Khu Vực {province.region}
            </h2>
            <div className="flex flex-wrap gap-2">
              {neighboringProvinces.map((p) => (
                <Link
                  key={p.code}
                  href={getProvincePath(p)}
                  className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 text-xs text-sanctuary-200 hover:text-gold-400 transition-colors"
                >
                  Hội Thánh {p.name}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
