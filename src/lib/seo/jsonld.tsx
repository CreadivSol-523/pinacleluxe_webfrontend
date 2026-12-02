// lib/seo/jsonld.tsx
// 2) Reusable JSON-LD — <JsonLd data={...} /> + builders. Static aur dynamic dono pages mein same tareeqe se.
// Server component hai (koi hook nahi), lekin client component ke andar bhi import ho sakta hai.
import { LOGO_PATH, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "./config";
import { absoluteUrl } from "./utils";

type JsonObject = Record<string, unknown>;

// "<" escape — taake data mein "</script>" aaye to page na toote
export const safeJsonLd = (obj: unknown) => JSON.stringify(obj).replace(/</g, "\\u003c");

export function JsonLd({ data }: { data?: JsonObject | (JsonObject | null | undefined)[] | null }) {
   if (!data) return null;
   const items = (Array.isArray(data) ? data : [data]).filter(Boolean) as JsonObject[];
   return (
      <>
         {items.map((item, i) => (
            <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(item) }} />
         ))}
      </>
   );
}

// ---------- Breadcrumbs (Breadcrumbs component bhi inhi ko use karta hai) ----------
export type BreadcrumbItem = { name: string; href?: string };

export const normalizeBreadcrumbs = (items: BreadcrumbItem[], includeHome = true, homeLabel = "Home"): BreadcrumbItem[] => (includeHome ? [{ name: homeLabel, href: "/" }, ...items] : items);

// Google ke mutabiq aakhri item ka `item` (URL) optional hai
export const breadcrumbJsonLd = (items: BreadcrumbItem[]): JsonObject => ({
   "@context": "https://schema.org",
   "@type": "BreadcrumbList",
   itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.href ? { item: absoluteUrl(it.href) } : {}),
   })),
});

// ---------- Site-wide (root layout mein ek dafa) ----------
export const organizationJsonLd = (): JsonObject => ({
   "@context": "https://schema.org",
   "@type": "Organization",
   "@id": `${SITE_URL}/#organization`,
   name: SITE_NAME,
   url: SITE_URL,
   logo: absoluteUrl(LOGO_PATH),
   ...(SOCIAL_LINKS.length ? { sameAs: SOCIAL_LINKS } : {}),
});

export const websiteJsonLd = (): JsonObject => ({
   "@context": "https://schema.org",
   "@type": "WebSite",
   "@id": `${SITE_URL}/#website`,
   name: SITE_NAME,
   url: SITE_URL,
});

// ---------- Generic page (about, contact, collection wagaira) ----------
export type WebPageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "FAQPage";

export const webPageJsonLd = (input: { name: string; description?: string; path: string; type?: WebPageType }): JsonObject => {
   const url = absoluteUrl(input.path);
   return {
      "@context": "https://schema.org",
      "@type": input.type ?? "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: input.name,
      ...(input.description ? { description: input.description } : {}),
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
   };
};

// Collection / listing pages ke liye (products ki list)
export const itemListJsonLd = (items: { name: string; path: string; image?: string }[]): JsonObject => ({
   "@context": "https://schema.org",
   "@type": "ItemList",
   itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(it.path),
      name: it.name,
      ...(it.image ? { image: it.image } : {}),
   })),
});

// ---------- Product ----------
export type OfferInput = {
   price: number;
   /** ISO code: "PKR", "GBP", "EUR" */
   currency: string;
   inStock: boolean;
   /** variant / material ka naam */
   name?: string;
   /** "PK", "GB" — eligibleRegion */
   regionCode?: string;
   url?: string;
};

export type ProductJsonLdInput = {
   name: string;
   description?: string;
   path: string;
   images?: string[];
   sku?: string;
   brand?: string;
   category?: string;
   material?: string;
   offers?: OfferInput[];
};

export const productJsonLd = (input: ProductJsonLdInput): JsonObject => {
   const url = absoluteUrl(input.path);
   const offers = (input.offers ?? [])
      .filter((o) => o.currency && Number(o.price) > 0)
      .map((o) => ({
         "@type": "Offer",
         ...(o.name ? { name: o.name } : {}),
         price: Number(o.price).toFixed(2),
         priceCurrency: o.currency,
         availability: o.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
         itemCondition: "https://schema.org/NewCondition",
         url: absoluteUrl(o.url ?? input.path),
         ...(o.regionCode ? { eligibleRegion: { "@type": "Country", name: o.regionCode } } : {}),
         seller: { "@type": "Organization", name: SITE_NAME },
      }));

   return {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: input.name,
      ...(input.description ? { description: input.description } : {}),
      ...(input.sku ? { sku: input.sku } : {}),
      url,
      ...(input.images?.length ? { image: input.images } : {}),
      brand: { "@type": "Brand", name: input.brand ?? SITE_NAME },
      ...(input.category ? { category: input.category } : {}),
      ...(input.material ? { material: input.material } : {}),
      ...(offers.length ? { offers } : {}),
   };
};
