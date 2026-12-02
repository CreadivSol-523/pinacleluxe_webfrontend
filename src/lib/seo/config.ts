// lib/seo/config.ts
// Poori site ke SEO constants — sirf yahin badalna hai.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pinacleluxe.com").replace(/\/$/, "");
export const SITE_NAME = "Pinacle Luxe";
export const LOCALE = "en_US";

// TODO: apni brand ki asli 1-2 line description likho (home / jin pages ki description na ho unka fallback)
export const DEFAULT_DESCRIPTION = "Shop premium luxury bags, jackets and accessories at Pinacle Luxe.";

// TODO: /public mein 1200x630 ki default share image rakho (jin pages ki apni image na ho unka fallback)
export const DEFAULT_OG_IMAGE = "/og-default.jpg";

// TODO: Organization schema ke liye logo (public folder mein) aur social profile URLs
export const LOGO_PATH = "/logo.png";
export const SOCIAL_LINKS: string[] = [];

// "@pinacleluxe" jaisa handle ho to likho, warna khali chhod do
export const TWITTER_HANDLE = "";

// Route bases (breadcrumb + sitemap + canonical inhi se bante hain)
export const PRODUCT_BASE_PATH = "/product";
// TODO: apna asli category/collection route daalo
export const CATEGORY_BASE_PATH = "/collection";