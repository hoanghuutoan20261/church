import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { Feedback } from "@/models/Feedback";

export const dynamic = "force-dynamic";

/**
 * POST /api/church-claim
 * Tiếp nhận yêu cầu "Tôi là quản trị Hội Thánh này (Xác minh & Quản lý)"
 * Lưu trực tiếp vào Hòm Thư Quản Trị (/superadmin) với phân loại claim_church.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const churchSlug = String(body.churchSlug || "").toLowerCase().trim();
    const fullName = String(body.fullName || "").trim();
    const roleTitle = String(body.roleTitle || "Mục sư / Ban Chấp Sự").trim();
    const contact = String(body.contact || "").trim();
    const note = String(body.note || "").trim();

    if (!churchSlug || !fullName || !contact) {
      return NextResponse.json(
        {
          success: false,
          error: "Vui lòng nhập đầy đủ Họ tên và Số điện thoại / Email liên hệ.",
        },
        { status: 400 }
      );
    }

    await connectDB();
    const church = await Church.findOne({ slug: churchSlug }).select("name slug").lean();
    const churchLabel = church ? `${church.name} (/${church.slug})` : `/${churchSlug}`;

    const message = [
      `[YÊU CẦU XÁC MINH & QUẢN LÝ HỘI THÁNH]`,
      `Hội Thánh: ${churchLabel}`,
      `Người đại diện: ${fullName} (${roleTitle})`,
      `Liên hệ: ${contact}`,
      note ? `Ghi chú xác minh: ${note}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const saved = await Feedback.create({
      senderName: `${fullName} (${roleTitle})`,
      contact,
      role: "pastor",
      category: "claim_church",
      rating: 5,
      message,
      churchSlug,
      pageUrl: `/${churchSlug}`,
      status: "new",
    });

    return NextResponse.json({
      success: true,
      message:
        "Đã gửi yêu cầu xác minh quyền quản trị thành công! Ban Quản Trị sẽ liên hệ xác thực và bàn giao quyền quản lý cho Hội Thánh sớm nhất.",
      data: { id: saved._id.toString() },
    });
  } catch (error: any) {
    console.error("POST /api/church-claim error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi gửi yêu cầu xác minh: " + error.message },
      { status: 500 }
    );
  }
}
