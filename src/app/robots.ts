import type { MetadataRoute } from "next";

/** Privé-app: niets te indexeren. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
