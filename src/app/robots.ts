import type {MetadataRoute} from "next";
import {siteOrigin} from "@/app/globals/lib/siteSeo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {userAgent: "*", allow: "/", disallow: "/api/"},
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
