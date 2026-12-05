import { NextRequest, NextResponse } from "next/server";
import { getAllPublishedHymns, getHymnById } from "@/lib/hymnsServer";

export const dynamic = "force-dynamic";

// GET /api/hymns?id=tc-415
export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (id) {
      const song = await getHymnById(id);
      if (!song) {
        return NextResponse.json(
          { success: false, error: "Không tìm thấy bài Thánh Ca" },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: song });
    }

    const songs = await getAllPublishedHymns();
    return NextResponse.json({
      success: true,
      count: songs.length,
      data: songs,
    });
  } catch (error: any) {
    console.error("GET /api/hymns error:", error);
    return NextResponse.json(
      { success: false, error: "Lỗi tải danh sách Thánh Ca" },
      { status: 500 }
    );
  }
}
