import { MetadataRoute } from "next";
import { connectDB } from "@/lib/mongoose";
import { Church } from "@/models/Church";
import { Post } from "@/models/Post";
import { BIBLE_BOOKS } from "@/data/bibleBooks";
import { VIETNAM_PROVINCES } from "@/lib/vietnamProvinces";
import { getAllPublishedHymns } from "@/lib/hymnsServer";
import {
  SITE_URL,
  getBibleBookPath,
  getHymnPath,
  getPostPath,
  getProvincePath,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/kinh-thanh`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/thanh-ca`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/ban-do`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  // All published Hymns & Chords pages (built-in + MongoDB)
  const publishedHymns = await getAllPublishedHymns();
  const hymnRoutes: MetadataRoute.Sitemap = publishedHymns.map((song) => ({
    url: `${SITE_URL}${getHymnPath(song.id)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // 66 Bible Book pages
  const bibleRoutes: MetadataRoute.Sitemap = BIBLE_BOOKS.map((book) => ({
    url: `${SITE_URL}${getBibleBookPath(book)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // 63 Vietnam Province pages
  const provinceRoutes: MetadataRoute.Sitemap = VIETNAM_PROVINCES.map((prov) => ({
    url: `${SITE_URL}${getProvincePath(prov)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  try {
    await connectDB();
    const churches = await Church.find({ isActive: true, isHidden: { $ne: true } })
      .select("slug updatedAt")
      .lean();

    const visibleSlugs = churches.map((c: any) => c.slug);

    const churchRoutes: MetadataRoute.Sitemap = churches.map((c: any) => ({
      url: `${SITE_URL}/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: "daily",
      priority: 0.9,
    }));

    const posts =
      visibleSlugs.length > 0
        ? await Post.find({ churchSlug: { $in: visibleSlugs } })
            .sort({ createdAt: -1 })
            .limit(500)
            .select("_id updatedAt createdAt")
            .lean()
        : [];

    const postRoutes: MetadataRoute.Sitemap = posts.map((p: any) => ({
      url: `${SITE_URL}${getPostPath(p._id.toString())}`,
      lastModified: p.updatedAt
        ? new Date(p.updatedAt)
        : p.createdAt
        ? new Date(p.createdAt)
        : now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    return [
      ...staticRoutes,
      ...churchRoutes,
      ...postRoutes,
      ...hymnRoutes,
      ...bibleRoutes,
      ...provinceRoutes,
    ];
  } catch (err) {
    console.error("Lỗi tạo sitemap.xml:", err);
    return [...staticRoutes, ...hymnRoutes, ...bibleRoutes, ...provinceRoutes];
  }
}
