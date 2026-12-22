import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Public pages only (My Prompts is personal and excluded). No lastModified, so it prerenders at build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/builder", "/templates", "/learn", "/privacy"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
