import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { getChurchAvatar } from "@/lib/churchAvatar";
import { realtimeHub } from "@/lib/realtimeHub";
import { isEffectivelyLive } from "@/lib/churchStatus";
import {
  EMPTY_BANKING_CONFIG,
  normalizeBankingInput,
  sanitizeBankingConfig,
} from "@/lib/vietnamBanks";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    // If specific slug is requested (used for live status polling)
    if (slug) {
      const church = await Church.findOne({
        slug: slug.toLowerCase().trim(),
        isActive: true,
      }).lean();

      if (!church) {
        return NextResponse.json(
          { success: false, error: "Hội Thánh không tồn tại" },
          { status: 404 }
        );
      }

      const activeViewers = realtimeHub.getViewersCount(church.slug);
      const effectiveLive = isEffectivelyLive(church.currentService, church.updatedAt);

      // Auto-heal stale stuck isLive in background
      if (church.currentService?.isLive && !effectiveLive) {
        Church.updateOne(
          { _id: church._id },
          { $set: { "currentService.isLive": false, "currentService.viewersCount": 0 } }
        ).catch(() => {});
      }

      return NextResponse.json({
        success: true,
        data: {
          ...church,
          bankingConfig: church.isReferenceListing
            ? EMPTY_BANKING_CONFIG
            : sanitizeBankingConfig(church.bankingConfig),
          currentService: church.currentService
            ? {
                ...church.currentService,
                isLive: effectiveLive,
                viewersCount: effectiveLive
                  ? Math.max(1, activeViewers || church.currentService.viewersCount || 1)
                  : 0,
              }
            : undefined,
          profileConfig: {
            ...church.profileConfig,
            avatarUrl: getChurchAvatar(
              church.name,
              church.slug,
              church.profileConfig?.avatarUrl
            ),
          },
        },
      });
    }

    const search = searchParams.get("search") || "";
    const denomination = searchParams.get("denomination") || "";

    const query: any = { isActive: true, isHidden: { $ne: true } };

    if (search.trim()) {
      query.name = { $regex: search.trim(), $options: "i" };
    }

    if (denomination && denomination !== "all" && denomination !== "Tất cả") {
      query.denomination = denomination;
    }

    const churches = await Church.find(query).sort({ createdAt: -1 }).lean();

    const staleIds: any[] = [];
    const enrichedChurches = churches.map((c: any) => {
      const effectiveLive = isEffectivelyLive(c.currentService, c.updatedAt);
      if (c.currentService?.isLive && !effectiveLive) {
        staleIds.push(c._id);
      }
      return {
        ...c,
        bankingConfig: c.isReferenceListing
          ? EMPTY_BANKING_CONFIG
          : sanitizeBankingConfig(c.bankingConfig),
        currentService: c.currentService
          ? {
              ...c.currentService,
              isLive: effectiveLive,
              viewersCount: effectiveLive ? c.currentService.viewersCount || 0 : 0,
            }
          : undefined,
        profileConfig: {
          ...c.profileConfig,
          avatarUrl: getChurchAvatar(c.name, c.slug, c.profileConfig?.avatarUrl),
        },
      };
    });

    if (staleIds.length > 0) {
      Church.updateMany(
        { _id: { $in: staleIds } },
        { $set: { "currentService.isLive": false, "currentService.viewersCount": 0 } }
      ).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      count: enrichedChurches.length,
      data: enrichedChurches,
    });
  } catch (error: any) {
    console.error("Lỗi lấy danh sách Hội Thánh:", error);
    return NextResponse.json(
      { error: "Không thể lấy danh sách Hội Thánh", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const {
      name,
      slug,
      denomination,
      address,
      streamKey,
      themeConfig,
      bankingConfig,
      liveSchedule,
    } = body;

    if (!name || !slug || !streamKey) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên Hội Thánh, mã slug và stream key" },
        { status: 400 }
      );
    }

    const baseSlug =
      slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, "") || "hoithanh";
    let formattedSlug = baseSlug;
    let slugCounter = 1;
    while (await Church.exists({ slug: formattedSlug })) {
      slugCounter++;
      formattedSlug = `${baseSlug}-${slugCounter}`;
    }

    const baseKey = streamKey.trim() || `${formattedSlug}-live`;
    let finalStreamKey =
      slugCounter > 1 && baseKey === `${baseSlug}-live`
        ? `${formattedSlug}-live`
        : baseKey;
    let keyCounter = 1;
    while (await Church.exists({ streamKey: finalStreamKey })) {
      keyCounter++;
      finalStreamKey = `${formattedSlug}-live-${keyCounter}`;
    }

    const newChurch = await Church.create({
      name: name.trim(),
      slug: formattedSlug,
      denomination: denomination || "Tin Lành Việt Nam",
      address: address || "Việt Nam",
      streamKey: finalStreamKey,
      themeConfig: themeConfig || { accentColor: "#c5a059", logoUrl: "" },
      bankingConfig: (() => {
        const normalized = normalizeBankingInput(bankingConfig);
        return normalized.ok ? normalized.value : EMPTY_BANKING_CONFIG;
      })(),
      liveSchedule: liveSchedule || "Chúa Nhật, 09:00 - 11:15",
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký Hội Thánh mới thành công!",
        data: newChurch,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Lỗi đăng ký Hội Thánh:", error);
    return NextResponse.json(
      { error: "Không thể đăng ký Hội Thánh", details: error.message },
      { status: 500 }
    );
  }
}
