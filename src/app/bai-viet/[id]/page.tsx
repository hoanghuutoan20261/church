import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongoose";
import { Post } from "@/models/Post";
import { Church } from "@/models/Church";
import { getChurchAvatar } from "@/lib/churchAvatar";
import { parseSermonVideoUrl } from "@/lib/streamConfig";
import { SermonVideoEmbed } from "@/components/common/SermonVideoEmbed";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  getPostPath,
  truncateSeoText,
} from "@/lib/seo";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Church as ChurchIcon,
  MapPin,
  MessageCircle,
  Newspaper,
  Radio,
  Video,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    id: string;
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  sermon: "Bài Giảng Lời Chúa",
  scripture: "Lời Chúa Hằng Ngày",
  devotion: "Tĩnh Nguyện Bồi Linh",
  announcement: "Thông Báo Mục Vụ",
  fellowship: "Sinh Hoạt & Thông Công",
  worship: "Thờ Phượng & Tôn Vinh",
};

async function loadPostAndChurch(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const post = await Post.findById(id).lean();
  if (!post) return null;

  const church = await Church.findOne({ slug: post.churchSlug }).lean();
  if (!church || church.isActive === false || church.isHidden === true) {
    return null;
  }
  return { post: post as any, church: church as any };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await loadPostAndChurch(params.id);
  if (!data) {
    return {
      title: "Không Tìm Thấy Bài Viết",
      robots: { index: false, follow: false },
    };
  }

  const { post, church } = data;
  const rawTitle =
    post.title?.trim() ||
    `${CATEGORY_LABELS[post.category] || "Bài Viết Mục Vụ"} — ${church.name}`;
  const seoTitle = truncateSeoText(`${rawTitle} | ${church.name}`, 60);
  const description = truncateSeoText(
    [
      post.scriptureVerse ? `Kinh Thánh: ${post.scriptureVerse}.` : "",
      post.content || "",
      `Chia sẻ từ ${church.name} (${church.address || "Việt Nam"}).`,
    ]
      .filter(Boolean)
      .join(" "),
    160
  );

  const parsedVideo = parseSermonVideoUrl(post.videoUrl);
  const ogImage =
    post.imageUrl?.trim() ||
    parsedVideo?.thumbnailUrl ||
    church.profileConfig?.coverImageUrl ||
    `${SITE_URL}/opengraph-image`;

  const canonicalUrl = `${SITE_URL}${getPostPath(params.id)}`;

  return {
    title: { absolute: seoTitle },
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: canonicalUrl,
      siteName: "Hội Thánh Tin Lành Việt Nam",
      title: seoTitle,
      description,
      publishedTime: post.createdAt ? new Date(post.createdAt).toISOString() : undefined,
      modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: rawTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function PostDetailPage({ params }: PageProps) {
  const data = await loadPostAndChurch(params.id);
  if (!data) {
    notFound();
  }

  const { post, church } = data;
  const postId = post._id.toString();
  const canonicalUrl = `${SITE_URL}${getPostPath(postId)}`;
  const parsedVideo = parseSermonVideoUrl(post.videoUrl);
  const categoryLabel = CATEGORY_LABELS[post.category] || "Bài Viết Mục Vụ";
  const postTitle = post.title?.trim() || `${categoryLabel} — ${church.name}`;
  const authorName =
    post.author?.name || church.profileConfig?.leadPastor || church.name;
  const churchAvatar = getChurchAvatar(
    church.name,
    church.slug,
    church.profileConfig?.avatarUrl
  );
  const publishedIso = post.createdAt
    ? new Date(post.createdAt).toISOString()
    : new Date().toISOString();
  const formattedDate = new Date(publishedIso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const relatedPosts = await Post.find({
    churchSlug: church.slug,
    _id: { $ne: post._id },
  })
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(4)
    .select("_id title category content videoUrl createdAt")
    .lean();

  const ogImage =
    post.imageUrl?.trim() ||
    parsedVideo?.thumbnailUrl ||
    church.profileConfig?.coverImageUrl ||
    `${SITE_URL}/opengraph-image`;

  const jsonLdArticle = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: postTitle,
    description: truncateSeoText(post.content || postTitle, 160),
    image: [ogImage],
    datePublished: publishedIso,
    dateModified: post.updatedAt
      ? new Date(post.updatedAt).toISOString()
      : publishedIso,
    articleSection: categoryLabel,
    inLanguage: "vi-VN",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: church.name,
      url: `${SITE_URL}/${church.slug}`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon-512x512.png`,
      },
    },
  };

  const jsonLdVideo = parsedVideo
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: postTitle,
        description: truncateSeoText(post.content || postTitle, 160),
        thumbnailUrl: [parsedVideo.thumbnailUrl || ogImage],
        uploadDate: publishedIso,
        embedUrl: parsedVideo.embedUrl || parsedVideo.originalUrl,
        contentUrl: parsedVideo.originalUrl,
        publisher: {
          "@type": "Organization",
          name: church.name,
        },
      }
    : null;

  const jsonLdBreadcrumb = buildBreadcrumbJsonLd([
    { name: "Trang Chủ", url: "/" },
    { name: church.name, url: `/${church.slug}?view=wall` },
    { name: truncateSeoText(postTitle, 50), url: getPostPath(postId) },
  ]);

  return (
    <div className="min-h-screen bg-sanctuary-900 text-sanctuary-100 flex flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdArticle) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      {jsonLdVideo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdVideo) }}
        />
      )}

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-sanctuary-950/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/${church.slug}?view=wall`}
            className="p-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 border border-white/[0.08] text-sanctuary-300 hover:text-gold-400 transition-colors shrink-0"
            title={`Về trang ${church.name}`}
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="text-[11px] text-sanctuary-400 flex items-center gap-1.5 truncate"
            >
              <Link href="/" className="hover:text-gold-400 hover:underline">
                Trang Chủ
              </Link>
              <span>/</span>
              <Link
                href={`/${church.slug}?view=wall`}
                className="hover:text-gold-400 hover:underline truncate"
              >
                {church.name}
              </Link>
            </nav>
          </div>
        </div>

        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        <article className="bg-sanctuary-950 border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
          {/* Article Meta & Title */}
          <div className="p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-serif font-semibold bg-gold-400/15 text-gold-400 border border-gold-400/35">
                {post.videoUrl ? (
                  <Video className="w-3.5 h-3.5" />
                ) : (
                  <Newspaper className="w-3.5 h-3.5" />
                )}
                <span>{categoryLabel}</span>
              </span>
              <time
                dateTime={publishedIso}
                className="text-xs text-sanctuary-400 inline-flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-gold-400" />
                <span>{formattedDate}</span>
              </time>
            </div>

            <h1 className="font-serif text-xl sm:text-3xl font-bold text-sanctuary-100 leading-snug">
              {postTitle}
            </h1>

            {/* Church / Author Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
              <Link
                href={`/${church.slug}?view=wall`}
                className="flex items-center gap-3 group min-w-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={churchAvatar}
                  alt={church.name}
                  className="w-10 h-10 rounded-full object-cover border border-gold-400/50 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-serif font-bold text-sm text-sanctuary-100 group-hover:text-gold-400 transition-colors truncate">
                    {church.name}
                  </p>
                  <p className="text-xs text-sanctuary-400 truncate">
                    {authorName} • {church.address || "Việt Nam"}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Link
                  href={`/${church.slug}?view=sanctuary`}
                  className="px-3 py-1.5 rounded-lg bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Phòng Thờ Phượng</span>
                </Link>
                <Link
                  href={`/${church.slug}?view=wall`}
                  className="px-3 py-1.5 rounded-lg bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border border-white/10 font-serif text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <ChurchIcon className="w-3.5 h-3.5 text-gold-400" />
                  <span>Tường Hội Thánh</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Embedded Sermon Video */}
          {post.videoUrl && (
            <div className="px-4 sm:px-7 pb-5">
              <SermonVideoEmbed
                url={post.videoUrl}
                title={postTitle}
                posterUrl={post.imageUrl}
              />
            </div>
          )}

          {/* Post Image (when no video) */}
          {!post.videoUrl && post.imageUrl && (
            <div className="px-4 sm:px-7 pb-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.imageUrl}
                alt={postTitle}
                className="w-full max-h-[520px] object-cover rounded-xl border border-white/[0.08]"
              />
            </div>
          )}

          {/* Scripture Quote */}
          {post.scriptureVerse && (
            <div className="mx-5 sm:mx-7 mb-5 p-4 rounded-xl bg-sanctuary-900 border-l-4 border-gold-400 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-serif font-bold text-gold-400">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Lời Chúa Nền Tảng</span>
              </div>
              <p className="font-serif italic text-sm sm:text-base text-sanctuary-100 leading-relaxed">
                &ldquo;{post.scriptureVerse}&rdquo;
              </p>
            </div>
          )}

          {/* Main Article Body */}
          {post.content && (
            <div className="px-5 sm:px-7 pb-7">
              <div className="text-sm sm:text-base text-sanctuary-200 leading-relaxed whitespace-pre-line font-sans">
                {post.content}
              </div>
            </div>
          )}

          {/* Comments Preview */}
          {Array.isArray(post.comments) && post.comments.length > 0 && (
            <div className="px-5 sm:px-7 py-5 bg-sanctuary-900/60 border-t border-white/[0.06] space-y-3">
              <h2 className="font-serif text-sm font-bold text-sanctuary-100 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-gold-400" />
                <span>Lời Hiệp Ý &amp; Bình Luận ({post.comments.length})</span>
              </h2>
              <div className="space-y-2.5">
                {post.comments.slice(0, 8).map((c: any, idx: number) => (
                  <div
                    key={c._id ? c._id.toString() : idx}
                    className="p-3 rounded-xl bg-sanctuary-950 border border-white/[0.06] text-xs space-y-1"
                  >
                    <p className="font-semibold text-sanctuary-100">
                      {c.authorName || "Tín Hữu"}
                    </p>
                    <p className="text-sanctuary-300 leading-relaxed">{c.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Church Info Summary Card */}
        <section className="p-5 rounded-2xl bg-sanctuary-950 border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wider font-serif font-bold text-gold-400">
              Thông Tin Hội Thánh
            </p>
            <h2 className="font-serif text-base font-bold text-sanctuary-100">
              {church.name}
            </h2>
            <p className="text-xs text-sanctuary-400 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gold-400" />
                {church.address || "Việt Nam"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gold-400" />
                {church.liveSchedule || "Chúa Nhật hằng tuần"}
              </span>
            </p>
          </div>
          <Link
            href={`/${church.slug}?view=wall`}
            className="px-4 py-2 rounded-xl bg-gold-400 hover:bg-gold-500 text-stone-950 font-serif font-bold text-xs shrink-0 text-center transition-colors"
          >
            Xem Thêm Bài Giảng Của Hội Thánh →
          </Link>
        </section>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-serif text-base sm:text-lg font-bold text-sanctuary-100">
              Bài Viết &amp; Bài Giảng Khác Từ {church.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedPosts.map((rp: any) => (
                <Link
                  key={rp._id.toString()}
                  href={getPostPath(rp._id.toString())}
                  className="p-4 rounded-xl bg-sanctuary-950 hover:bg-sanctuary-850 border border-white/[0.08] hover:border-gold-400/40 transition-colors space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-gold-400 font-serif font-semibold">
                    {rp.videoUrl ? (
                      <Video className="w-3.5 h-3.5" />
                    ) : (
                      <Newspaper className="w-3.5 h-3.5" />
                    )}
                    <span>{CATEGORY_LABELS[rp.category] || "Bài Viết"}</span>
                  </div>
                  <h3 className="font-serif text-sm font-bold text-sanctuary-100 line-clamp-2">
                    {rp.title || truncateSeoText(rp.content || "", 70)}
                  </h3>
                  {rp.content && (
                    <p className="text-xs text-sanctuary-400 line-clamp-2">
                      {rp.content}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
