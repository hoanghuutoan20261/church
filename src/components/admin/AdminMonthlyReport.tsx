"use client";

import React, { useEffect, useState } from "react";
import {
  FileSpreadsheet,
  Printer,
  Calendar,
  HeartHandshake,
  Newspaper,
  MessageSquare,
  RefreshCw,
  BellRing,
  Video,
} from "lucide-react";
import { CrossIcon } from "@/components/common/CrossIcon";

interface ReportData {
  month: string;
  monthLabel: string;
  generatedAt: string;
  church: {
    name: string;
    slug: string;
    denomination: string;
    address: string;
    leadPastor: string;
  };
  followerCount: number;
  prayerStats: {
    total: number;
    newCount: number;
    prayingCount: number;
    completedCount: number;
    needsCallCount: number;
    byCategory: { category: string; count: number }[];
  };
  salvationStats: {
    total: number;
    newCount: number;
    contactedCount: number;
    discipleshipCount: number;
  };
  postStats: {
    total: number;
    sermonVideoCount: number;
    totalAmenLikes: number;
    totalComments: number;
  };
  chatStats: {
    totalMessages: number;
    amenMessages: number;
  };
  prayers: {
    id: string;
    name: string;
    contact: string;
    category: string;
    content: string;
    wantsPastorCall: boolean;
    status: string;
    createdAt: string;
  }[];
  salvations: {
    id: string;
    fullName: string;
    phoneNumber: string;
    city: string;
    status: string;
    createdAt: string;
  }[];
  posts: {
    id: string;
    title: string;
    category: string;
    hasVideo: boolean;
    videoUrl: string;
    likesCount: number;
    commentsCount: number;
    createdAt: string;
  }[];
}

function getMonthValue(offsetMonths = 0): string {
  const vn = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const d = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth() + offsetMonths, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function csvEscape(val: unknown): string {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

function prayerStatusVi(s: string) {
  if (s === "completed") return "Đã hoàn tất";
  if (s === "praying") return "Đang cầu thay";
  return "Mới gửi đến";
}

function salvationStatusVi(s: string) {
  if (s === "discipleship") return "Đang môn đồ hóa";
  if (s === "contacted") return "Đã liên hệ";
  return "Cần chăm sóc";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const AdminMonthlyReport: React.FC<{ churchSlug?: string }> = ({ churchSlug }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthValue(0));
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async (month: string) => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ month });
      if (churchSlug) qs.set("slug", churchSlug);
      const res = await fetch(`/api/admin/report?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể tải báo cáo");
      }
      setReport(json.data);
    } catch (err: any) {
      setError(err.message || "Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(selectedMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, churchSlug]);

  const handleExportExcelCsv = () => {
    if (!report) return;
    const rows: string[][] = [
      ["BÁO CÁO MỤC VỤ HÀNG THÁNG", report.monthLabel],
      ["Hội Thánh", report.church.name],
      ["Hệ phái", report.church.denomination],
      ["Mục sư Quản nhiệm", report.church.leadPastor],
      ["Ngày xuất báo cáo", new Date().toLocaleString("vi-VN")],
      [],
      ["I. TỔNG QUAN CHỈ SỐ MỤC VỤ", "Số lượng"],
      ["Tổng nan đề cầu nguyện", String(report.prayerStats.total)],
      ["  - Cần Mục sư gọi lại", String(report.prayerStats.needsCallCount)],
      ["  - Đã hiệp ý & hoàn tất", String(report.prayerStats.completedCount)],
      ["Tổng thân hữu tiếp nhận Chúa", String(report.salvationStats.total)],
      ["  - Cần chăm sóc ngay", String(report.salvationStats.newCount)],
      ["  - Đã liên hệ", String(report.salvationStats.contactedCount)],
      ["  - Đang môn đồ hóa", String(report.salvationStats.discipleshipCount)],
      ["Tổng bài viết trên Tường", String(report.postStats.total)],
      ["  - Số Video Bài Giảng", String(report.postStats.sermonVideoCount)],
      ["  - Tổng lượt Amen bài viết", String(report.postStats.totalAmenLikes)],
      ["  - Tổng bình luận", String(report.postStats.totalComments)],
      ["Tin nhắn hiệp ý phòng Live", String(report.chatStats.totalMessages)],
      ["Thiết bị đăng ký nhận thông báo đẩy", String(report.followerCount)],
      [],
      ["II. DANH SÁCH THÂN HỮU TIẾP NHẬN CHÚA"],
      ["STT", "Họ và Tên", "Số Điện Thoại", "Tỉnh / Thành Phố", "Trạng Thái", "Thời Gian"],
      ...report.salvations.map((s, idx) => [
        String(idx + 1),
        s.fullName,
        s.phoneNumber,
        s.city,
        salvationStatusVi(s.status),
        new Date(s.createdAt).toLocaleString("vi-VN"),
      ]),
      [],
      ["III. DANH SÁCH NAN ĐỀ CẦU NGUYỆN KÍN"],
      ["STT", "Người Gửi", "Liên Hệ", "Nhóm Nan Đề", "Cần Gọi Lại", "Trạng Thái", "Nội Dung", "Thời Gian"],
      ...report.prayers.map((p, idx) => [
        String(idx + 1),
        p.name,
        p.contact,
        p.category,
        p.wantsPastorCall ? "Có" : "Không",
        prayerStatusVi(p.status),
        p.content,
        new Date(p.createdAt).toLocaleString("vi-VN"),
      ]),
      [],
      ["IV. BÀI VIẾT & VIDEO BÀI GIẢNG TRONG THÁNG"],
      ["STT", "Tiêu Đề", "Chuyên Mục", "Có Video", "Lượt Amen", "Bình Luận", "Ngày Đăng"],
      ...report.posts.map((p, idx) => [
        String(idx + 1),
        p.title,
        p.category,
        p.hasVideo ? "Có" : "Không",
        String(p.likesCount),
        String(p.commentsCount),
        new Date(p.createdAt).toLocaleDateString("vi-VN"),
      ]),
    ];

    const csvContent = "\uFEFF" + rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao-cao-muc-vu-${report.church.slug}-${report.month}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePrintPdf = () => {
    if (!report) return;
    const w = window.open("", "_blank", "width=900,height=750");
    if (!w) {
      alert("Trình duyệt đang chặn cửa sổ in. Vui lòng cho phép popup rồi thử lại.");
      return;
    }

    const salvationRows =
      report.salvations.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;">Chưa có thân hữu mới trong ${escapeHtml(report.monthLabel)}</td></tr>`
        : report.salvations
            .map(
              (s, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${escapeHtml(s.fullName)}</strong></td>
            <td>${escapeHtml(s.phoneNumber)}</td>
            <td>${escapeHtml(s.city || "—")}</td>
            <td>${escapeHtml(salvationStatusVi(s.status))}</td>
          </tr>`
            )
            .join("");

    const prayerRows =
      report.prayers.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;">Chưa có nan đề cầu nguyện trong ${escapeHtml(report.monthLabel)}</td></tr>`
        : report.prayers
            .map(
              (p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${escapeHtml(p.name)}</strong>${p.contact ? `<br/><small>${escapeHtml(p.contact)}</small>` : ""}</td>
            <td>${escapeHtml(p.category)}${p.wantsPastorCall ? `<br/><strong style="color:#b91c1c;">Cần gọi lại</strong>` : ""}</td>
            <td>${escapeHtml(p.content)}</td>
            <td>${escapeHtml(prayerStatusVi(p.status))}</td>
          </tr>`
            )
            .join("");

    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Báo Cáo Mục Vụ ${escapeHtml(report.monthLabel)} — ${escapeHtml(report.church.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Georgia, "Times New Roman", serif; color: #111827; margin: 28px; line-height: 1.5; }
    .header { text-align: center; border-bottom: 2px solid #b58e46; padding-bottom: 14px; margin-bottom: 20px; }
    .header h1 { margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
    .header p { margin: 4px 0 0; font-size: 13px; color: #4b5563; font-family: system-ui, sans-serif; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; font-family: system-ui, sans-serif; }
    .kpi { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px; text-align: center; background: #f9fafb; }
    .kpi .num { font-size: 22px; font-weight: 700; color: #8a6421; }
    .kpi .lbl { font-size: 11px; color: #4b5563; margin-top: 2px; }
    h2 { font-size: 14px; text-transform: uppercase; color: #8a6421; border-left: 3px solid #b58e46; padding-left: 8px; margin: 20px 0 10px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; font-family: system-ui, sans-serif; margin-bottom: 16px; }
    th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #f3f4f6; font-weight: 600; }
    .sign { margin-top: 32px; display: flex; justify-content: flex-end; font-family: system-ui, sans-serif; font-size: 12px; }
    .sign-box { text-align: center; width: 220px; }
    .sign-box .line { margin-top: 52px; font-weight: 700; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Báo Cáo Mục Vụ — ${escapeHtml(report.monthLabel)}</h1>
    <p><strong>${escapeHtml(report.church.name)}</strong> (${escapeHtml(report.church.denomination)})</p>
    <p>Địa chỉ: ${escapeHtml(report.church.address)} • Xuất ngày ${new Date().toLocaleDateString("vi-VN")}</p>
  </div>

  <div class="kpi-grid">
    <div class="kpi"><div class="num">${report.prayerStats.total}</div><div class="lbl">Nan đề cầu nguyện</div></div>
    <div class="kpi"><div class="num">${report.salvationStats.total}</div><div class="lbl">Thân hữu tin Chúa</div></div>
    <div class="kpi"><div class="num">${report.postStats.total} (${report.postStats.sermonVideoCount} video)</div><div class="lbl">Bài viết & Bài giảng</div></div>
    <div class="kpi"><div class="num">${report.chatStats.totalMessages}</div><div class="lbl">Tin nhắn hiệp ý Live</div></div>
  </div>

  <h2>1. Danh Sách Thân Hữu Tiếp Nhận Chúa (${report.salvationStats.total})</h2>
  <table>
    <thead><tr><th style="width:36px">#</th><th>Họ và Tên</th><th>Số Điện Thoại</th><th>Tỉnh/TP</th><th>Trạng Thái</th></tr></thead>
    <tbody>${salvationRows}</tbody>
  </table>

  <h2>2. Danh Sách Nan Đề Cầu Nguyện Kín (${report.prayerStats.total})</h2>
  <table>
    <thead><tr><th style="width:36px">#</th><th>Người Gửi</th><th>Nhóm Nan Đề</th><th>Nội Dung</th><th>Trạng Thái</th></tr></thead>
    <tbody>${prayerRows}</tbody>
  </table>

  <div class="sign">
    <div class="sign-box">
      <div>Xác nhận Ban Mục Vụ</div>
      <div class="line">${escapeHtml(report.church.leadPastor)}</div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="border-b border-stone-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#c5a059]" />
            <span>Báo Cáo Mục Vụ Hàng Tháng</span>
          </h2>
          <p className="text-xs text-stone-400">
            Tổng hợp nan đề cầu nguyện, thân hữu tin Chúa và tương tác bài giảng để trình Ban Chấp Sự
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#0f1115] border border-stone-700 rounded-lg px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#c5a059]" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs text-stone-100 font-mono focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedMonth(getMonthValue(0))}
            className="px-2.5 py-1.5 rounded-lg bg-stone-850 hover:bg-stone-800 border border-stone-700 text-xs text-stone-300 cursor-pointer"
          >
            Tháng này
          </button>
          <button
            type="button"
            onClick={() => setSelectedMonth(getMonthValue(-1))}
            className="px-2.5 py-1.5 rounded-lg bg-stone-850 hover:bg-stone-800 border border-stone-700 text-xs text-stone-300 cursor-pointer"
          >
            Tháng trước
          </button>

          <button
            type="button"
            onClick={handleExportExcelCsv}
            disabled={!report || loading}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Xuất Excel (.csv)</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={!report || loading}
            className="px-3 py-1.5 rounded-lg bg-[#c5a059] hover:bg-[#d6b068] disabled:opacity-40 text-stone-950 text-xs font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / Lưu PDF</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-[#c5a059] animate-spin mx-auto" />
          <p className="text-xs text-stone-400 font-serif">Đang tổng hợp số liệu mục vụ...</p>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-800 text-xs text-red-300">
          {error}
        </div>
      ) : report ? (
        <div className="space-y-5">
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#0f1115] border border-stone-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>Nan Đề Cầu Nguyện</span>
                <HeartHandshake className="w-4 h-4 text-[#c5a059]" />
              </div>
              <p className="font-mono text-2xl font-bold text-stone-100">
                {report.prayerStats.total}
              </p>
              <p className="text-[11px] text-stone-400">
                {report.prayerStats.needsCallCount} cần gọi lại • {report.prayerStats.completedCount} đã xong
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0f1115] border border-stone-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>Thân Hữu Tin Chúa</span>
                <CrossIcon className="w-4 h-4 text-[#c5a059]" />
              </div>
              <p className="font-mono text-2xl font-bold text-stone-100">
                {report.salvationStats.total}
              </p>
              <p className="text-[11px] text-stone-400">
                {report.salvationStats.newCount} mới • {report.salvationStats.discipleshipCount} môn đồ hóa
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0f1115] border border-stone-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>Bài Viết & Bài Giảng</span>
                <Newspaper className="w-4 h-4 text-[#c5a059]" />
              </div>
              <p className="font-mono text-2xl font-bold text-stone-100">
                {report.postStats.total}
              </p>
              <p className="text-[11px] text-stone-400">
                {report.postStats.sermonVideoCount} video • {report.postStats.totalAmenLikes} lượt Amen
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0f1115] border border-stone-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-400">
                <span>Hiệp Ý & Theo Dõi</span>
                <MessageSquare className="w-4 h-4 text-[#c5a059]" />
              </div>
              <p className="font-mono text-2xl font-bold text-stone-100">
                {report.chatStats.totalMessages}
              </p>
              <p className="text-[11px] text-stone-400 flex items-center gap-1">
                <BellRing className="w-3 h-3 text-[#c5a059]" />
                <span>{report.followerCount} thiết bị bật nhắc lịch</span>
              </p>
            </div>
          </div>

          {/* Salvation Follow-up Table */}
          <div className="rounded-xl bg-[#0f1115] border border-stone-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold text-stone-100">
                1. Thân Hữu Tiếp Nhận Chúa ({report.monthLabel})
              </h3>
              <span className="text-xs font-mono text-[#c5a059]">{report.salvations.length} người</span>
            </div>
            {report.salvations.length === 0 ? (
              <p className="p-5 text-xs text-stone-500 text-center">
                Chưa có thân hữu mới ghi nhận trong {report.monthLabel}.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-900/60 text-stone-400 border-b border-stone-800">
                    <tr>
                      <th className="py-2.5 px-4">Họ Tên</th>
                      <th className="py-2.5 px-3">Số Điện Thoại</th>
                      <th className="py-2.5 px-3">Tỉnh / TP</th>
                      <th className="py-2.5 px-3">Trạng Thái</th>
                      <th className="py-2.5 px-4 text-right">Ngày Quyết Định</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800">
                    {report.salvations.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 px-4 font-serif font-bold text-stone-100">{s.fullName}</td>
                        <td className="py-2.5 px-3 font-mono text-[#c5a059]">{s.phoneNumber}</td>
                        <td className="py-2.5 px-3 text-stone-300">{s.city || "—"}</td>
                        <td className="py-2.5 px-3 text-stone-300">{salvationStatusVi(s.status)}</td>
                        <td className="py-2.5 px-4 text-right font-mono text-stone-400">
                          {new Date(s.createdAt).toLocaleDateString("vi-VN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Prayer Requests Table */}
          <div className="rounded-xl bg-[#0f1115] border border-stone-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-serif text-sm font-bold text-stone-100">
                2. Nan Đề Cầu Nguyện Tiếp Nhận ({report.monthLabel})
              </h3>
              <div className="flex items-center gap-1.5 flex-wrap">
                {report.prayerStats.byCategory.map((c) => (
                  <span
                    key={c.category}
                    className="text-[10px] px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-300"
                  >
                    {c.category}: <strong>{c.count}</strong>
                  </span>
                ))}
              </div>
            </div>
            {report.prayers.length === 0 ? (
              <p className="p-5 text-xs text-stone-500 text-center">
                Chưa có nan đề nào trong {report.monthLabel}.
              </p>
            ) : (
              <div className="divide-y divide-stone-800">
                {report.prayers.map((p) => (
                  <div key={p.id} className="p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-serif font-bold text-stone-100">{p.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400">
                          {p.category}
                        </span>
                        {p.wantsPastorCall && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-semibold">
                            Cần gọi lại
                          </span>
                        )}
                      </div>
                      <p className="text-stone-300 leading-relaxed">{p.content}</p>
                    </div>
                    <div className="text-right shrink-0 text-[11px] text-stone-400">
                      <span className="block font-medium">{prayerStatusVi(p.status)}</span>
                      <span className="font-mono text-[10px]">
                        {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Posts & Sermon Videos in Month */}
          <div className="rounded-xl bg-[#0f1115] border border-stone-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-800 flex items-center justify-between">
              <h3 className="font-serif text-sm font-bold text-stone-100">
                3. Bài Viết & Video Bài Giảng Đã Đăng ({report.posts.length})
              </h3>
              <span className="text-xs text-stone-400">
                {report.postStats.totalAmenLikes} Amen • {report.postStats.totalComments} bình luận
              </span>
            </div>
            {report.posts.length === 0 ? (
              <p className="p-5 text-xs text-stone-500 text-center">
                Chưa có bài viết nào trong {report.monthLabel}.
              </p>
            ) : (
              <div className="divide-y divide-stone-800">
                {report.posts.map((p) => (
                  <div key={p.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      {p.hasVideo && <Video className="w-3.5 h-3.5 text-[#c5a059] shrink-0" />}
                      <span className="font-serif font-medium text-stone-100 truncate">{p.title}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-[11px] text-stone-400 font-mono">
                      <span>{p.likesCount} Amen</span>
                      <span>{p.commentsCount} bình luận</span>
                      <span>{new Date(p.createdAt).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AdminMonthlyReport;
