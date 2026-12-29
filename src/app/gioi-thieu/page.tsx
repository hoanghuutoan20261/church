import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Landmark,
  Music2,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { SITE_URL, buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Giới Thiệu, Minh Bạch Tài Chính & Bản Quyền",
  description:
    "Hội Thánh VN (hoithanhvn.com) là nền tảng công nghệ độc lập, miễn phí hỗ trợ các Hội Thánh Tin Lành kết nối mục vụ, thờ phượng trực tuyến, đọc Kinh Thánh và Thánh Ca.",
  alternates: {
    canonical: `${SITE_URL}/gioi-thieu`,
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE_URL}/gioi-thieu`,
    siteName: "Hội Thánh VN",
    title: "Giới Thiệu, Minh Bạch Tài Chính & Bản Quyền | Hội Thánh VN",
    description:
      "Nền tảng công nghệ độc lập phục vụ cộng đồng Hội Thánh Tin Lành tại Việt Nam — cam kết minh bạch tài chính và tôn trọng bản quyền nội dung.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
};

export default function AboutPage() {
  const jsonLdAbout = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Giới Thiệu Nền Tảng Hội Thánh VN",
    url: `${SITE_URL}/gioi-thieu`,
    inLanguage: "vi-VN",
    description:
      "Tuyên bố nền tảng công nghệ độc lập, nguyên tắc minh bạch tài chính VietQR và chính sách bản quyền nội dung của hoithanhvn.com.",
  };

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: "Giới Thiệu & Minh Bạch", url: "/gioi-thieu" },
  ]);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdAbout) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title="Về Trang Chủ"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="font-serif text-sm sm:text-base font-bold text-sanctuary-100 truncate">
            Giới Thiệu, Minh Bạch &amp; Điều Khoản — Hội Thánh VN
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Hero */}
        <section className="p-6 sm:p-7 rounded-2xl bg-sanctuary-950 border border-gold-400/30 space-y-3 shadow-lg">
          <p className="text-[11px] uppercase tracking-widest font-serif font-bold text-gold-400">
            hoithanhvn.com • Nền Tảng Công Nghệ Độc Lập
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-sanctuary-100 leading-tight">
            Giới Thiệu Nền Tảng Kết Nối &amp; Thờ Phượng Trực Tuyến Tin Lành
          </h1>
          <p className="text-sm text-sanctuary-300 leading-relaxed">
            <strong>Hội Thánh VN (hoithanhvn.com)</strong> là nền tảng công nghệ độc lập,
            được xây dựng miễn phí nhằm hỗ trợ các Hội Thánh, Điểm Nhóm Tin Lành thuộc mọi
            hệ phái tại Việt Nam có công cụ thờ phượng trực tuyến, quản lý bài giảng, cầu
            nguyện kín, đọc Kinh Thánh và tra cứu Thánh Ca thuận tiện trên điện thoại và máy
            tính.
          </p>
          <div className="p-3.5 rounded-xl bg-sanctuary-900 border border-white/[0.08] text-xs text-sanctuary-300 leading-relaxed">
            <strong className="text-gold-400">Tuyên bố độc lập:</strong>{" "}
            hoithanhvn.com <strong>không phải</strong> cổng thông tin pháp lý đại diện cho
            một giáo hội hay Tổng Liên Hội duy nhất nào. Mọi Hội Thánh Tin Lành (HTTL Việt
            Nam, Báp-tít, Trưởng Lão, Liên Hữu Cơ Đốc, Hội Thánh Độc Lập, Điểm Nhóm tư
            gia...) đều bình đẳng và hoàn toàn chủ động quản lý nội dung trên trang riêng
            của mình.
          </div>
        </section>

        {/* Section 1: Minh Bạch Tài Chính */}
        <section
          id="tai-chinh"
          className="p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-3 shadow-md"
        >
          <h2 className="font-serif text-lg sm:text-xl font-bold text-sanctuary-100 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-gold-400 shrink-0" />
            <span>1. Cam Kết Minh Bạch Tài Chính (Dâng Hiến VietQR)</span>
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-sanctuary-300 leading-relaxed list-disc pl-5">
            <li>
              <strong>Không thu hộ, không giữ tiền, không thu phí trung gian:</strong>{" "}
              hoithanhvn.com chỉ hiển thị mã VietQR tạo trực tiếp từ số tài khoản ngân hàng
              do chính Ban Quản Trị từng Hội Thánh cấu hình. Mọi khoản chuyển khoản đi thẳng
              từ ngân hàng của tín hữu đến tài khoản của Hội Thánh địa phương.
            </li>
            <li>
              <strong>Cơ chế xác minh chính chủ:</strong> Các Hội Thánh đã được đội ngũ
              quản trị xác thực thông tin sẽ hiển thị huy hiệu{" "}
              <span className="text-emerald-400 font-semibold">Đã xác minh</span>. Với các
              điểm nhóm ở trạng thái{" "}
              <span className="text-amber-400 font-semibold">Thông tin tham khảo</span>{" "}
              (chưa có quản trị Hội Thánh tiếp nhận), hệ thống{" "}
              <strong>ẩn hoàn toàn</strong> chức năng Dâng Hiến VietQR để phòng ngừa giả
              mạo.
            </li>
            <li>
              <strong>Khuyến nghị an toàn:</strong> Trước khi chuyển khoản dâng hiến, quý
              con cái Chúa vui lòng luôn đối chiếu đúng tên chủ tài khoản và xác nhận với
              Mục sư / Ban Chấp Sự Hội Thánh mình đang sinh hoạt.
            </li>
          </ul>
        </section>

        {/* Section 2: Quy Trình Xác Minh & Tiếp Nhận Quản Lý (Claim) */}
        <section
          id="xac-minh"
          className="p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-3 shadow-md"
        >
          <h2 className="font-serif text-lg sm:text-xl font-bold text-sanctuary-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0" />
            <span>2. Xác Minh &amp; Bàn Giao Quyền Quản Lý Hội Thánh</span>
          </h2>
          <p className="text-xs sm:text-sm text-sanctuary-300 leading-relaxed">
            Nếu Hội Thánh của quý vị đang xuất hiện trên danh bạ ở trạng thái{" "}
            <em>Thông tin tham khảo</em> hoặc muốn đăng ký dấu <strong>Đã xác minh</strong>,
            Mục sư Quản Nhiệm hoặc Ban Chấp Sự có thể bấm nút{" "}
            <strong>&ldquo;Tôi là quản trị Hội Thánh này&rdquo;</strong> ngay trên trang
            Hội Thánh hoặc liên hệ qua mục Góp Ý. Chúng tôi sẽ xác thực qua số điện thoại /
            thông tin Hội Thánh và bàn giao toàn quyền quản trị miễn phí.
          </p>
        </section>

        {/* Section 3: Bản Quyền Nội Dung & Ghi Nguồn */}
        <section
          id="ban-quyen"
          className="p-6 rounded-2xl bg-sanctuary-950 border border-white/[0.08] space-y-3 shadow-md"
        >
          <h2 className="font-serif text-lg sm:text-xl font-bold text-sanctuary-100 flex items-center gap-2">
            <Scale className="w-5 h-5 text-gold-400 shrink-0" />
            <span>3. Ghi Nguồn &amp; Chính Sách Bản Quyền Nội Dung</span>
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-sanctuary-300 leading-relaxed list-disc pl-5">
            <li>
              <strong>Kinh Thánh trực tuyến (/kinh-thanh):</strong> Bản Truyền Thống 1925
              (Cadman) là bản dịch truyền thống lâu đời phục vụ cộng đồng Tin Lành Việt Nam;
              các bản dịch hiện đại (Bản Dịch Mới, NIV) được truy vấn trích dẫn phục vụ đọc
              và học Lời Chúa cá nhân, phi thương mại. Mọi bản quyền thuộc về các tổ chức
              dịch thuật &amp; xuất bản tương ứng.
            </li>
            <li>
              <strong>Thánh Ca &amp; Hợp Âm (/thanh-ca):</strong> Tập trung vào kho Thánh
              Ca Tin Lành truyền thống cổ điển; các ca khúc thờ phượng đương đại đều ghi rõ
              tên tác giả/nguyên tác nhằm mục đích hỗ trợ tập hát và thờ phượng phi lợi
              nhuận tại Hội Thánh.
            </li>
            <li>
              <strong>Tiếp nhận &amp; gỡ bỏ bản quyền (DMCA):</strong> Nếu quý tác giả, dịch
              giả hoặc đơn vị giữ bản quyền yêu cầu điều chỉnh ghi nguồn hoặc gỡ bỏ bất kỳ
              nội dung nào, vui lòng gửi thông báo qua nút <strong>Góp Ý</strong> (góc màn
              hình) — chúng tôi cam kết xử lý trong vòng <strong>24 giờ</strong>.
            </li>
          </ul>
        </section>

        {/* Quick Navigation */}
        <section className="p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-sanctuary-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Khám phá các công cụ miễn phí trên Hội Thánh VN:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/kinh-thanh"
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-400" />
              <span>Kinh Thánh 66 Sách</span>
            </Link>
            <Link
              href="/thanh-ca"
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <Music2 className="w-3.5 h-3.5 text-gold-400" />
              <span>Thánh Ca &amp; Hợp Âm</span>
            </Link>
            <Link
              href="/ban-do"
              className="px-3 py-1.5 rounded-lg bg-sanctuary-900 hover:bg-sanctuary-850 border border-white/10 text-sanctuary-200 hover:text-gold-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-gold-400" />
              <span>Bản Đồ Hội Thánh</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
