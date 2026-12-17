import type { MetadataRoute } from "next";
import { COMPETITOR_SLUGS } from "@/lib/competitors";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/alternatives`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...COMPETITOR_SLUGS.map((slug) => ({
      url: `${SITE_URL}/alternatives/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${SITE_URL}/switch/microsoft-to-do`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
