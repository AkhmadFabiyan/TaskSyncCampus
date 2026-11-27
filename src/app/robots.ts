import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// Pages other than "/" carry noindex in their metadata (DR-001).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
