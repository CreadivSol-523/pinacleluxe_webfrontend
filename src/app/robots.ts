import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
   const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pinacleluxe.com";

   return {
      rules: {
         userAgent: "*",
         allow: "/",
         disallow: [
            "/admin/",
            "/api/",
            "/checkout",
            "/payment/",
            "/order-confirmation/",
            "/cart",
         ],
      },
      sitemap: `${siteUrl}/sitemap.xml`,
   };
}