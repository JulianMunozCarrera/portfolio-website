import type { MetadataRoute } from "next";
import { me } from "@/config/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: me.url, changeFrequency: "monthly" }];
}
