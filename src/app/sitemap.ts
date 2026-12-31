import type { MetadataRoute } from "next";
import { YEAR_PATHS, yearReview } from "@/lib/year";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://gfazioli.github.io";
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/it/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // Its data stops changing with the year, so it carries the last day it counts
    { url: `${base}${YEAR_PATHS.en}`, lastModified: yearReview.through, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}${YEAR_PATHS.it}`, lastModified: yearReview.through, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/legal/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/it/legal/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/privacy/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/it/privacy/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/goodies/terms/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/it/goodies/terms/`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
