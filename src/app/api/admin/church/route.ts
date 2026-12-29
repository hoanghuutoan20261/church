import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { getAuthUser } from "@/lib/auth";
import { realtimeHub } from "@/lib/realtimeHub";
import { normalizeBankingInput } from "@/lib/vietnamBanks";
import { sendPushToChurchFollowers } from "@/lib/webPush";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authSession = await getAuthUser(req);
    if (!authSession) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu đăng nhập quản trị" },
        { status: 401 }
      );
    }

    await connectDB();
    const targetSlug = req.nextUrl.searchParams.get("slug");
    let church = null;
    if (authSession.role === "superadmin" && targetSlug) {
      church = await Church.findOne({ slug: targetSlug.toLowerCase().trim() });
    }
    if (!church && authSession.churchId) {
      church = await Church.findById(authSession.churchId);
    }
    if (!church && authSession.churchSlug) {
      church = await Church.findOne({ slug: authSession.churchSlug.toLowerCase().trim() });
    }

    if (!church) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy Hội Thánh tương ứng" },
        { status: 404 }
      );
    }

    if (authSession.role !== "superadmin" && church.isActive === false) {
      return NextResponse.json(
        {
          success: false,
          error:
            church.lockReason?.trim()
              ? `Hội Thánh đang bị tạm khóa: ${church.lockReason}`
              : "Hội Thánh này hiện đang bị tạm khóa bởi Tổng Quản Trị.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: church,
    });
  } catch (error: any) {
    console.error("Lỗi lấy thông tin quản trị Hội Thánh:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi hệ thống" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authSession = await getAuthUser(req);
    if (!authSession) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu đăng nhập quản trị" },
        { status: 401 }
      );
    }

    await connectDB();
    const body = await req.json();

    const {
      name,
      denomination,
      address,
      liveSchedule,
      worshipSchedules,
      currentService,
      bankingConfig,
      themeConfig,
      streamType,
      streamUrl,
      churchSlug,
      churchId,
    } = body;

    let church = null;
    if (authSession.role === "superadmin") {
      const targetSlug = churchSlug || req.nextUrl.searchParams.get("slug");
      const targetId = churchId || body._id || body.id;
      if (targetSlug) {
        church = await Church.findOne({ slug: targetSlug.toLowerCase().trim() });
      } else if (targetId) {
        church = await Church.findById(targetId);
      }
      if (!church && authSession.churchId) {
        church = await Church.findById(authSession.churchId);
      }
    } else {
      if (authSession.churchId) {
        church = await Church.findById(authSession.churchId);
      } else if (authSession.churchSlug) {
        church = await Church.findOne({ slug: authSession.churchSlug.toLowerCase().trim() });
      }
    }

    if (!church) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy Hội Thánh tương ứng" },
        { status: 404 }
      );
    }

    if (authSession.role !== "superadmin" && church.isActive === false) {
      return NextResponse.json(
        {
          success: false,
          error:
            church.lockReason?.trim()
              ? `Hội Thánh đang bị tạm khóa: ${church.lockReason}`
              : "Hội Thánh này hiện đang bị tạm khóa bởi Tổng Quản Trị.",
        },
        { status: 403 }
      );
    }

    if (name) church.name = name.trim();
    if (denomination) church.denomination = denomination.trim();
    if (address) church.address = address.trim();
    if (liveSchedule) church.liveSchedule = liveSchedule.trim();

    if (Array.isArray(worshipSchedules)) {
      church.worshipSchedules = worshipSchedules;
      if (!liveSchedule && worshipSchedules.length > 0) {
        church.liveSchedule = worshipSchedules
          .map((s: any) => `${s.dayOfWeek}: ${s.title ? s.title + " " : ""}(${s.time})`)
          .join(" • ");
      }
    }

    const wasLive = Boolean(church.currentService?.isLive);

    if (currentService) {
      const nextIsLive =
        currentService.isLive ?? church.currentService?.isLive ?? false;
      church.currentService = {
        title: currentService.title ?? church.currentService?.title ?? "",
        speaker: currentService.speaker ?? church.currentService?.speaker ?? "",
        speakerTitle:
          currentService.speakerTitle ??
          church.currentService?.speakerTitle ??
          "Diễn giả",
        scriptureReference:
          currentService.scriptureReference ??
          church.currentService?.scriptureReference ??
          "",
        welcomeMessage:
          currentService.welcomeMessage ??
          church.currentService?.welcomeMessage ??
          "",
        isLive: nextIsLive,
        liveStartedAt: nextIsLive
          ? !wasLive
            ? new Date()
            : church.currentService?.liveStartedAt || new Date()
          : null,
        viewersCount:
          currentService.viewersCount ??
          church.currentService?.viewersCount ??
          0,
        stages: Array.isArray(currentService.stages)
          ? currentService.stages.map((st: any, idx: number) => ({
              id: st.id || String(idx + 1),
              name: (st.name || "").trim() || `Tiết mục ${idx + 1}`,
              time: (st.time || "").trim() || "09:00",
              status: ["completed", "current", "upcoming"].includes(st.status)
                ? st.status
                : "upcoming",
            }))
          : church.currentService?.stages ?? [],
      };
    }

    if (body.profileConfig) {
      church.profileConfig = {
        coverImageUrl:
          body.profileConfig.coverImageUrl ?? church.profileConfig?.coverImageUrl,
        avatarUrl: body.profileConfig.avatarUrl ?? church.profileConfig?.avatarUrl,
        about: body.profileConfig.about ?? church.profileConfig?.about,
        leadPastor:
          body.profileConfig.leadPastor ?? church.profileConfig?.leadPastor,
        contactPhone:
          body.profileConfig.contactPhone ?? church.profileConfig?.contactPhone,
        contactEmail:
          body.profileConfig.contactEmail ?? church.profileConfig?.contactEmail,
        slogan: body.profileConfig.slogan ?? church.profileConfig?.slogan,
        googleMapUrl:
          body.profileConfig.googleMapUrl ?? church.profileConfig?.googleMapUrl ?? "",
        galleryImages: Array.isArray(body.profileConfig.galleryImages)
          ? body.profileConfig.galleryImages
          : church.profileConfig?.galleryImages ?? [],
      };
    }

    if (bankingConfig) {
      const normalizedBanking = normalizeBankingInput({
        bankName: bankingConfig.bankName ?? church.bankingConfig?.bankName ?? "",
        accountNumber:
          bankingConfig.accountNumber ?? church.bankingConfig?.accountNumber ?? "",
        accountHolder:
          bankingConfig.accountHolder ?? church.bankingConfig?.accountHolder ?? "",
        branch: bankingConfig.branch ?? church.bankingConfig?.branch ?? "",
      });
      if (!normalizedBanking.ok) {
        return NextResponse.json(
          { success: false, error: normalizedBanking.error },
          { status: 400 }
        );
      }
      church.bankingConfig = normalizedBanking.value;
    }

    if (themeConfig) {
      church.themeConfig = {
        accentColor:
          themeConfig.accentColor ?? church.themeConfig?.accentColor ?? "#c5a059",
        logoUrl: themeConfig.logoUrl ?? church.themeConfig?.logoUrl ?? "",
      };
    }

    if (typeof streamType === "string") {
      church.streamType = streamType as any;
    }
    if (typeof streamUrl === "string") {
      church.streamUrl = streamUrl.trim();
    }

    await church.save();

    // Broadcast live status & program update to all sanctuary viewers in real time
    if (church.currentService) {
      try {
        realtimeHub.emitStatus(church.slug, {
          isLive: Boolean(church.currentService.isLive),
          title: church.currentService.title,
          speaker: church.currentService.speaker,
          speakerTitle: church.currentService.speakerTitle,
          viewersCount: church.currentService.viewersCount,
          scriptureReference: church.currentService.scriptureReference,
          welcomeMessage: church.currentService.welcomeMessage,
          stages: church.currentService.stages,
          streamType: church.streamType,
          streamUrl: church.streamUrl,
        });
      } catch (e) {
        console.warn("Lỗi phát sóng trạng thái buổi nhóm trực tiếp:", e);
      }

      // Send Web Push notification to followers when transitioning from Off-Air to Live
      if (!wasLive && Boolean(church.currentService.isLive)) {
        sendPushToChurchFollowers(church.slug, {
          title: `${church.name} đang phát sóng trực tiếp!`,
          body:
            church.currentService.title?.trim() ||
            "Lễ Thờ Phượng trực tuyến vừa bắt đầu. Kính mời quý con cái Chúa hiệp ý tham dự!",
          url: `/${church.slug}?view=sanctuary`,
          tag: `live-${church.slug}`,
        }).catch((e) => console.warn("Lỗi gửi thông báo đẩy Go-Live:", e));
      }
    }

    return NextResponse.json({
      success: true,
      message: "Cập nhật cấu hình Hội Thánh thành công!",
      data: church,
    });
  } catch (error: any) {
    console.error("Lỗi cập nhật cấu hình Hội Thánh:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Lỗi cập nhật dữ liệu" },
      { status: 500 }
    );
  }
}
