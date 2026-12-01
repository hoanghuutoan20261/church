import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { PushSubscriptionModel } from "@/models/PushSubscription";
import { getVapidPublicKey, isWebPushConfigured } from "@/lib/webPush";

export const dynamic = "force-dynamic";

// GET /api/push/subscribe?churchSlug=...&endpoint=...
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const churchSlug = searchParams.get("churchSlug")?.toLowerCase().trim();
    const endpoint = searchParams.get("endpoint")?.trim();

    await connectDB();

    let followerCount = 0;
    if (churchSlug) {
      followerCount = await PushSubscriptionModel.countDocuments({
        churchSlugs: churchSlug,
      });
    }

    let subscribedSlugs: string[] = [];
    if (endpoint) {
      const sub = await PushSubscriptionModel.findOne({ endpoint }).lean();
      if (sub) subscribedSlugs = sub.churchSlugs || [];
    }

    return NextResponse.json({
      success: true,
      vapidPublicKey: getVapidPublicKey(),
      webPushEnabled: isWebPushConfigured(),
      followerCount,
      subscribedSlugs,
    });
  } catch (error: any) {
    console.error("GET /api/push/subscribe error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi kiểm tra đăng ký thông báo" },
      { status: 500 }
    );
  }
}

// POST /api/push/subscribe — Đăng ký / theo dõi một Hội Thánh để nhận Web Push
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { subscription, churchSlug, remindBeforeMinutes = 15 } = body;

    const cleanSlug = String(churchSlug || "").toLowerCase().trim();
    if (!cleanSlug) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã Hội Thánh (churchSlug)" },
        { status: 400 }
      );
    }

    if (
      !subscription ||
      typeof subscription.endpoint !== "string" ||
      !subscription.keys?.p256dh ||
      !subscription.keys?.auth
    ) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu đăng ký Web Push không hợp lệ" },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        $set: {
          keys: {
            p256dh: subscription.keys.p256dh,
            auth: subscription.keys.auth,
          },
          remindBeforeMinutes: Math.max(5, Math.min(60, Number(remindBeforeMinutes) || 15)),
          userAgent: req.headers.get("user-agent") || "",
        },
        $addToSet: { churchSlugs: cleanSlug },
      },
      { upsert: true, new: true }
    );

    const followerCount = await PushSubscriptionModel.countDocuments({
      churchSlugs: cleanSlug,
    });

    return NextResponse.json({
      success: true,
      message: "Đã bật thông báo đẩy cho Hội Thánh này!",
      data: {
        churchSlugs: updated.churchSlugs,
        followerCount,
      },
    });
  } catch (error: any) {
    console.error("POST /api/push/subscribe error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể lưu đăng ký thông báo: " + error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/push/subscribe — Bỏ theo dõi thông báo đẩy cho một Hội Thánh
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { endpoint, churchSlug } = body;
    const cleanSlug = String(churchSlug || "").toLowerCase().trim();

    if (!endpoint || !cleanSlug) {
      return NextResponse.json(
        { success: false, error: "Thiếu endpoint hoặc churchSlug" },
        { status: 400 }
      );
    }

    await connectDB();

    await PushSubscriptionModel.updateOne(
      { endpoint },
      { $pull: { churchSlugs: cleanSlug } }
    );

    const followerCount = await PushSubscriptionModel.countDocuments({
      churchSlugs: cleanSlug,
    });

    return NextResponse.json({
      success: true,
      message: "Đã tắt thông báo đẩy cho Hội Thánh này.",
      data: { followerCount },
    });
  } catch (error: any) {
    console.error("DELETE /api/push/subscribe error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể hủy đăng ký thông báo" },
      { status: 500 }
    );
  }
}
