import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import "./globals.css";
import { PwaRegistrar } from "@/components/common/PwaRegistrar";
import { FeedbackWidget } from "@/components/common/FeedbackWidget";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const serifFont = Lora({
  subsets: ["latin", "vietnamese"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://hoithanhvn.com"),
  title: {
    default: "Hội Thánh Tin Lành Việt Nam — Thờ Phượng Trực Tuyến",
    template: "%s | Hội Thánh VN",
  },
  description:
    "Cổng kết nối Hội Thánh Tin Lành Việt Nam: xem lễ thờ phượng Chúa Nhật trực tuyến, video bài giảng, đọc Kinh Thánh 66 sách, Thánh Ca có hợp âm & bản đồ Hội Thánh gần bạn.",
  keywords: [
    "hội thánh tin lành việt nam",
    "thờ phượng trực tuyến",
    "nhà thờ tin lành gần đây",
    "bài giảng tin lành",
    "trực tiếp chúa nhật",
    "đọc kinh thánh online",
    "thánh ca tin lành hợp âm",
    "hội thánh online",
    "cầu nguyện trực tuyến",
    "hoithanhvn",
  ],
  authors: [{ name: "Hội Thánh Tin Lành Việt Nam", url: "https://hoithanhvn.com" }],
  creator: "Hội Thánh Tin Lành Việt Nam",
  publisher: "Hội Thánh Tin Lành Việt Nam",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  verification: {
    google: "89DFUjWeaqNRLW9XEm3BPidr3bGwm-KWETr2kF2a4lQ",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://hoithanhvn.com",
    siteName: "Hội Thánh Tin Lành Việt Nam",
    title: "Hội Thánh Tin Lành Việt Nam — Thờ Phượng Trực Tuyến",
    description:
      "Xem lễ thờ phượng Chúa Nhật trực tuyến, bài giảng video, Kinh Thánh 1 năm, Thánh Ca & Hợp Âm và tìm Hội Thánh Tin Lành gần bạn.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Hội Thánh Tin Lành Việt Nam — Thờ Phượng Trực Tuyến",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hội Thánh Tin Lành Việt Nam — Thờ Phượng Trực Tuyến",
    description:
      "Xem lễ thờ phượng Chúa Nhật trực tuyến, bài giảng video, Kinh Thánh 1 năm & Bản đồ Hội Thánh Tin Lành toàn quốc.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Hội Thánh VN",
  },
  icons: {
    icon: "/favicon-32x32.png",
    apple: "/apple-touch-icon.png",
  },
};

const jsonLdWebsite = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://hoithanhvn.com/#website",
      name: "Hội Thánh Tin Lành Việt Nam",
      alternateName: ["Hội Thánh VN", "Hội Thánh Tin Lành Việt Nam Online"],
      url: "https://hoithanhvn.com",
      description:
        "Cổng kết nối các Hội Thánh Tin Lành Việt Nam: thờ phượng Chúa Nhật trực tuyến, video bài giảng, đọc Kinh Thánh 66 sách, Thánh Ca & Hợp Âm và bản đồ Hội Thánh toàn quốc.",
      inLanguage: "vi-VN",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://hoithanhvn.com/?search={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://hoithanhvn.com/#organization",
      name: "Hội Thánh Tin Lành Việt Nam — Cổng Kết Nối Mục Vụ",
      url: "https://hoithanhvn.com",
      logo: {
        "@type": "ImageObject",
        url: "https://hoithanhvn.com/icon-512x512.png",
        width: 512,
        height: 512,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`light ${sansFont.variable} ${serifFont.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("church_theme");if(t==="dark"||t==="light"){var d=document.documentElement;d.classList.remove("dark","light");d.classList.add(t);}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }}
        />
      </head>
      <body className="bg-sanctuary-900 text-sanctuary-100 font-sans selection:bg-gold-400/20 selection:text-gold-300">
        {children}
        <FeedbackWidget />
        <PwaRegistrar />
      </body>
    </html>
  );
}
