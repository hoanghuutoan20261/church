import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { Hymn, HymnCategory } from "@/models/Hymn";
import { requireSuperadmin } from "@/lib/superadminAuth";
import { HYMNS_DATABASE } from "@/data/hymnsDataset";
import {
  HYMN_CATEGORY_LABELS,
  generateHymnSlug,
  parseLyricsTextToStanzas,
} from "@/lib/hymnsServer";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES: HymnCategory[] = [
  "traditional",
  "praise",
  "contemporary",
  "communion",
  "christmas",
];

function normalizeHymnPayload(raw: any) {
  const title = String(raw.title || "").trim();
  if (!title) return { error: "Thiếu tên bài Thánh Ca" };

  const numRaw =
    raw.number !== undefined && raw.number !== null && raw.number !== ""
      ? Number(raw.number)
      : null;
  const number = numRaw !== null && Number.isFinite(numRaw) && numRaw > 0 ? Math.floor(numRaw) : null;

  const category: HymnCategory = VALID_CATEGORIES.includes(raw.category)
    ? raw.category
    : "traditional";

  const stanzas =
    Array.isArray(raw.stanzas) && raw.stanzas.length > 0
      ? raw.stanzas
      : parseLyricsTextToStanzas(String(raw.lyricsText || raw.lyrics || ""));

  if (!stanzas || stanzas.length === 0) {
    return { error: `Bài "${title}" chưa có lời bài hát` };
  }

  const slug = String(raw.slug || raw.id || "").trim().toLowerCase() || generateHymnSlug(title, number);

  return {
    value: {
      slug,
      number,
      title,
      originalTitle: String(raw.originalTitle || "").trim(),
      author: String(raw.author || "Thánh Ca Tin Lành Việt Nam").trim(),
      category,
      categoryName: HYMN_CATEGORY_LABELS[category],
      defaultKey: String(raw.defaultKey || "C").trim() || "C",
      tempo: String(raw.tempo || "Vừa phải (84 bpm)").trim(),
      timeSignature: String(raw.timeSignature || "4/4").trim(),
      theme: String(raw.theme || "Thờ Phượng & Tôn Vinh").trim(),
      stanzas,
      isPublished: raw.isPublished !== false,
    },
  };
}

// GET /api/superadmin/hymns
export async function GET(req: NextRequest) {
  const { errorResponse } = await requireSuperadmin(req);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const customHymns = await Hymn.find({}).sort({ number: 1, createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      builtInCount: HYMNS_DATABASE.length,
      customCount: customHymns.length,
      data: customHymns,
    });
  } catch (error: any) {
    console.error("GET /api/superadmin/hymns error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi tải danh sách Thánh Ca" },
      { status: 500 }
    );
  }
}

// POST /api/superadmin/hymns (single song OR bulk `{ songs: [...] }`)
export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireSuperadmin(req);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await req.json();

    // Bulk import mode
    if (Array.isArray(body.songs)) {
      let imported = 0;
      const errors: string[] = [];

      for (const item of body.songs) {
        const parsed = normalizeHymnPayload(item);
        if ("error" in parsed || !parsed.value) {
          errors.push(parsed.error || "Dữ liệu không hợp lệ");
          continue;
        }
        await Hymn.findOneAndUpdate(
          { slug: parsed.value.slug },
          {
            $set: {
              ...parsed.value,
              submittedBy: user?.fullName || "Superadmin",
            },
          },
          { upsert: true, new: true }
        );
        imported++;
      }

      return NextResponse.json({
        success: true,
        imported,
        errors,
        message: `Đã nhập thành công ${imported} bài Thánh Ca vào thư viện!`,
      });
    }

    // Single create/upsert mode
    const parsed = normalizeHymnPayload(body);
    if ("error" in parsed || !parsed.value) {
      return NextResponse.json(
        { success: false, error: parsed.error || "Thiếu thông tin bài Thánh Ca" },
        { status: 400 }
      );
    }

    const saved = await Hymn.findOneAndUpdate(
      { slug: parsed.value.slug },
      {
        $set: {
          ...parsed.value,
          submittedBy: user?.fullName || "Superadmin",
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: `Đã lưu bài Thánh Ca "${saved.title}"!`,
      data: saved,
    });
  } catch (error: any) {
    console.error("POST /api/superadmin/hymns error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi lưu Thánh Ca: " + error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/superadmin/hymns?slug=...
export async function DELETE(req: NextRequest) {
  const { errorResponse } = await requireSuperadmin(req);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const slug = req.nextUrl.searchParams.get("slug")?.toLowerCase().trim();
    const id = req.nextUrl.searchParams.get("id")?.trim();

    if (!slug && !id) {
      return NextResponse.json(
        { success: false, error: "Thiếu slug hoặc id bài Thánh Ca cần xóa" },
        { status: 400 }
      );
    }

    const deleted = slug
      ? await Hymn.findOneAndDelete({ slug })
      : await Hymn.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy bài Thánh Ca tùy chỉnh để xóa" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Đã xóa bài "${deleted.title}" khỏi kho MongoDB.`,
    });
  } catch (error: any) {
    console.error("DELETE /api/superadmin/hymns error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi xóa Thánh Ca: " + error.message },
      { status: 500 }
    );
  }
}
