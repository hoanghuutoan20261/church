import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { getAuthUser } from "@/lib/auth";
import { sendPushToChurchFollowers } from "@/lib/webPush";

export const dynamic = "force-dynamic";

// POST /api/admin/push/notify — Mục sư / Ban kỹ thuật gửi thông báo nhắc giờ nhóm cho tín hữu đang theo dõi
export async function POST(req: NextRequest) {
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
    const { churchSlug, title, message, minutesBefore = 15 } = body;

    let church = null;
    if (authSession.role === "superadmin" && churchSlug) {
      church = await Church.findOne({ slug: String(churchSlug).toLowerCase().trim() });
    } else if (authSession.churchId) {
      church = await Church.findById(authSession.churchId);
    } else if (authSession.churchSlug) {
      church = await Church.findOne({ slug: authSession.churchSlug.toLowerCase().trim() });
    }

    if (!church) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy Hội Thánh tương ứng" },
        { status: 404 }
      );
    }

    const pushTitle =
      (title || "").trim() || `${church.name} sắp lên sóng sau ${minutesBefore} phút`;
    const pushBody =
      (message || "").trim() ||
      `${church.currentService?.title || "Lễ Thờ Phượng trực tuyến"} sắp bắt đầu. Kính mời quý con cái Chúa chuẩn bị lòng hiệp ý thờ phượng!`;

    const result = await sendPushToChurchFollowers(church.slug, {
      title: pushTitle,
      body: pushBody,
      url: `/${church.slug}?view=sanctuary`,
      tag: `remind-${church.slug}`,
    });

    if (!result.configured) {
      return NextResponse.json({
        success: true,
        configured: false,
        message:
          "Chưa cấu hình khóa VAPID (NEXT_PUBLIC_VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY) trên máy chủ để đẩy Web Push nền.",
        data: result,
      });
    }

    return NextResponse.json({
      success: true,
      configured: true,
      message:
        result.total === 0
          ? "Chưa có thiết bị tín hữu nào bật nhận thông báo đẩy của Hội Thánh."
          : `Đã gửi thông báo nhắc lịch nhóm tới ${result.sent}/${result.total} thiết bị!`,
      data: result,
    });
  } catch (error: any) {
    console.error("POST /api/admin/push/notify error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi gửi thông báo đẩy: " + error.message },
      { status: 500 }
    );
  }
}
