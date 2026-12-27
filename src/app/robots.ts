import type { MetadataRoute } from "next";
import { me } from "@/config/portfolio";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${me.url}/sitemap.xml` };
}
