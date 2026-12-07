import type { MetadataRoute } from "next";
import { getDigestDates } from "@/lib/data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const digests = await getDigestDates();
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/archive`, changeFrequency: "daily", priority: 0.6 },
    ...digests.map((d) => ({
      url: `${siteUrl}/archive/${d.date}`,
      lastModified: new Date(`${d.date}T07:00:00+09:00`),
      changeFrequency: "never" as const,
      priority: 0.5,
    })),
  ];
}
