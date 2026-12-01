import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { PrayerRequest } from "@/models/PrayerRequest";
import { SalvationDecision } from "@/models/SalvationDecision";
import { Post } from "@/models/Post";
import { ChatMessage } from "@/models/ChatMessage";
import { PushSubscriptionModel } from "@/models/PushSubscription";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/admin/report?month=YYYY-MM&slug=...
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

    const { searchParams } = new URL(req.url);
    const slugParam = searchParams.get("slug");
    const monthParam = searchParams.get("month"); // YYYY-MM

    let church = null;
    if (authSession.role === "superadmin" && slugParam) {
      church = await Church.findOne({ slug: slugParam.toLowerCase().trim() }).lean();
    } else if (authSession.churchId) {
      church = await Church.findById(authSession.churchId).lean();
    } else if (authSession.churchSlug) {
      church = await Church.findOne({ slug: authSession.churchSlug.toLowerCase().trim() }).lean();
    }

    if (!church) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy Hội Thánh" },
        { status: 404 }
      );
    }

    // Parse month (VN timezone UTC+7)
    const nowVn = new Date(Date.now() + 7 * 60 * 60 * 1000);
    let year = nowVn.getUTCFullYear();
    let month = nowVn.getUTCMonth() + 1; // 1..12

    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [yStr, mStr] = monthParam.split("-");
      const parsedY = parseInt(yStr, 10);
      const parsedM = parseInt(mStr, 10);
      if (parsedY >= 2020 && parsedY <= 2100 && parsedM >= 1 && parsedM <= 12) {
        year = parsedY;
        month = parsedM;
      }
    }

    // Month boundaries in UTC corresponding to 00:00:00 VN time
    const startUtc = new Date(Date.UTC(year, month - 1, 1, -7, 0, 0));
    const endUtc = new Date(Date.UTC(year, month, 1, -7, 0, 0));
    const dateFilter = { $gte: startUtc, $lt: endUtc };
    const slug = church.slug;

    const [prayers, salvations, posts, chatMessages, followerCount] = await Promise.all([
      PrayerRequest.find({ churchSlug: slug, createdAt: dateFilter })
        .sort({ createdAt: -1 })
        .lean(),
      SalvationDecision.find({ churchSlug: slug, createdAt: dateFilter })
        .sort({ createdAt: -1 })
        .lean(),
      Post.find({ churchSlug: slug, createdAt: dateFilter })
        .sort({ createdAt: -1 })
        .lean(),
      ChatMessage.find({ churchSlug: slug, createdAt: dateFilter }).lean(),
      PushSubscriptionModel.countDocuments({ churchSlugs: slug }),
    ]);

    const prayerStats = {
      total: prayers.length,
      newCount: prayers.filter((p) => p.status === "new").length,
      prayingCount: prayers.filter((p) => p.status === "praying").length,
      completedCount: prayers.filter((p) => p.status === "completed").length,
      needsCallCount: prayers.filter((p) => p.wantsPastorCall).length,
      byCategory: Object.entries(
        prayers.reduce<Record<string, number>>((acc, p) => {
          const k = p.category || "Khác";
          acc[k] = (acc[k] || 0) + 1;
          return acc;
        }, {})
      ).map(([category, count]) => ({ category, count })),
    };

    const salvationStats = {
      total: salvations.length,
      newCount: salvations.filter((s) => s.status === "pending_pastoral_care" || !s.status).length,
      contactedCount: salvations.filter((s) => s.status === "contacted").length,
      discipleshipCount: salvations.filter((s) => s.status === "discipleship").length,
    };

    const postStats = {
      total: posts.length,
      sermonVideoCount: posts.filter((p) => p.category === "sermon" || Boolean(p.videoUrl?.trim()))
        .length,
      totalAmenLikes: posts.reduce((sum, p) => sum + (p.likesCount || 0), 0),
      totalComments: posts.reduce((sum, p) => sum + (p.comments?.length || 0), 0),
    };

    const chatStats = {
      totalMessages: chatMessages.length,
      amenMessages: chatMessages.filter((m) => m.isAmenOnly).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        month: `${year}-${String(month).padStart(2, "0")}`,
        monthLabel: `Tháng ${String(month).padStart(2, "0")}/${year}`,
        generatedAt: new Date().toISOString(),
        church: {
          name: church.name,
          slug: church.slug,
          denomination: church.denomination,
          address: church.address,
          leadPastor: church.profileConfig?.leadPastor || "Mục sư Quản Nhiệm",
        },
        followerCount,
        prayerStats,
        salvationStats,
        postStats,
        chatStats,
        prayers: prayers.map((p: any) => ({
          id: p._id.toString(),
          name: p.isAnonymous ? "Ẩn danh" : p.name || "Tín hữu",
          contact: p.contact || "",
          category: p.category || "Khác",
          content: p.prayerContent || "",
          wantsPastorCall: Boolean(p.wantsPastorCall),
          status: p.status || "new",
          createdAt: p.createdAt,
        })),
        salvations: salvations.map((s: any) => ({
          id: s._id.toString(),
          fullName: s.fullName || "",
          phoneNumber: s.phoneNumber || "",
          city: s.city || "",
          status: s.status || "pending_pastoral_care",
          createdAt: s.createdAt,
        })),
        posts: posts.map((p: any) => ({
          id: p._id.toString(),
          title: p.title || "",
          category: p.category || "announcement",
          hasVideo: Boolean(p.videoUrl?.trim()),
          videoUrl: p.videoUrl || "",
          likesCount: p.likesCount || 0,
          commentsCount: p.comments?.length || 0,
          createdAt: p.createdAt,
        })),
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/report error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi tổng hợp báo cáo mục vụ: " + error.message },
      { status: 500 }
    );
  }
}
