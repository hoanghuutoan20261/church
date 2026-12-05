import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://hoithanhvn.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/superadmin/", "/api/", "/projector/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
