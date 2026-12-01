import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Compass } from "lucide-react";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { ChurchMapDirectory, DirectoryChurch } from "@/components/churches/ChurchMapDirectory";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bản Đồ & Điểm Nhóm Hội Thánh Tin Lành Gần Tôi",
  description:
    "Tìm kiếm Hội Thánh Tin Lành gần bạn theo 63 Tỉnh/Thành phố hoặc định vị GPS, xem giờ thờ phượng Chúa Nhật và mở chỉ đường Google Maps.",
};

export default async function ChurchMapPage() {
  await connectDB();
  const docs = await Church.find({ isActive: true, isHidden: { $ne: true } })
    .sort({ createdAt: -1 })
    .lean();

  const churches: DirectoryChurch[] = docs.map((c: any) => ({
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
          isLive: Boolean(c.currentService.isLive),
          viewersCount: c.currentService.viewersCount || 0,
        }
      : undefined,
  }));

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5">
        <ChurchMapDirectory churches={churches} />
      </main>
    </div>
  );
}
