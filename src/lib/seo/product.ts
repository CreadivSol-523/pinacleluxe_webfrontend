// lib/seo/product.ts
// Sirf product-specific logic (variants, pricing, offers). Generic cheezein (metadata, JSON-LD, breadcrumbs) kit se aati hain.
import { CATEGORY_BASE_PATH, PRODUCT_BASE_PATH, SITE_NAME } from "./config";
import { productJsonLd, type BreadcrumbItem, type OfferInput } from "./jsonld";
import { absoluteUrl, clipText, cld, slugify } from "./utils";

// Purane imports (sitemap.ts, robots.ts) toot na jayein
export { SITE_NAME, SITE_URL, PRODUCT_BASE_PATH, CATEGORY_BASE_PATH } from "./config";
export { slugify, cld, cldOg } from "./utils";

// ---------- Types (loose, sirf SEO ke liye) ----------
type SeoRegion = { _id?: string; code?: string; name?: string; currency?: string } | string;

export type SeoPrice = {
    region?: SeoRegion;
    price: number;
    discountMode?: string;
    discountValue?: number;
};

export type SeoVariant = {
    material: string;
    price?: SeoPrice[];
    colors?: { hex?: { code?: string; colorName?: string }; images?: string[] }[];
};

export type SeoProduct = {
    _id: string;
    name: string;
    slug?: string;
    description?: string;
    categories?: { _id?: string; name: string; slug: string }[];
    badge?: string;
    isVariable?: boolean;
    pricing?: SeoPrice[];
    images?: string[];
    thumbnail?: string[] | string;
    variants?: SeoVariant[];
    stock?: number;
};

const toArray = <T,>(v: T | T[] | undefined | null): T[] => (Array.isArray(v) ? v : v ? [v] : []);
const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const joinList = (list: string[]) => (list.length <= 1 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);

const CURRENCY_MAP: Record<string, string> = { "£": "GBP", rs: "PKR", pkr: "PKR", "€": "EUR", $: "USD" };
const toIsoCurrency = (c?: string) => {
    if (!c) return undefined;
    const key = c.trim();
    return CURRENCY_MAP[key.toLowerCase()] ?? (/^[A-Z]{3}$/.test(key) ? key : undefined);
};

// Client ke price logic ke saath bilkul same calculation
export const calcFinalPrice = (p: SeoPrice) => {
    const price = Number(p.price ?? 0);
    const dv = Number(p.discountValue ?? 0);
    const mode = String(p.discountMode ?? "").toLowerCase();
    const isPct = mode === "percentage" || mode === "percent";
    const raw = dv > 0 ? (isPct ? Math.round((price * dv) / 100) : dv) : 0;
    return Math.max(0, price - Math.min(raw, price));
};

// ---------- URLs ----------
export const buildProductPath = (slug: string, materialSlug?: string) => `${PRODUCT_BASE_PATH}/${slug}${materialSlug ? `?material=${encodeURIComponent(materialSlug)}` : ""}`;
export const buildProductUrl = (slug: string, materialSlug?: string) => absoluteUrl(buildProductPath(slug, materialSlug));

// ---------- Variant / images ----------
export const getActiveVariant = (product: SeoProduct, materialParam?: string | null): SeoVariant | undefined => {
    if (!product.isVariable || !materialParam) return undefined;
    return (product.variants ?? []).find((v) => slugify(v.material) === slugify(materialParam));
};

export const getProductImages = (product: SeoProduct, variant?: SeoVariant): string[] => {
    const variantImages = (variant?.colors ?? []).flatMap((c) => c.images ?? []);
    const all = [...variantImages, ...toArray(product.thumbnail), ...(product.images ?? [])].filter((u): u is string => typeof u === "string" && u.length > 0);
    return Array.from(new Set(all));
};

// ---------- Metadata text ----------
export const buildMetaTitle = (product: SeoProduct, variant?: SeoVariant) => {
    const base = `${product.name}${variant ? ` – ${capitalize(variant.material)}` : ""}`;
    const category = product.categories?.[0]?.name;
    const withCategory = category ? `${base} | ${category} | ${SITE_NAME}` : `${base} | ${SITE_NAME}`;
    // Google ~60 chars ke baad cut karta hai, isliye lamba ho to category hata do
    return withCategory.length <= 60 ? withCategory : `${base} | ${SITE_NAME}`;
};

export const buildMetaDescription = (product: SeoProduct, variant?: SeoVariant) => {
    const parts = [`Shop the ${product.name}${variant ? ` in ${variant.material}` : ""} at ${SITE_NAME}.`];
    if (!variant && product.isVariable) {
        const materials = (product.variants ?? []).map((v) => v.material).filter(Boolean);
        if (materials.length > 1) parts.push(`Available in ${joinList(materials)}.`);
    }
    if (product.description?.trim()) parts.push(product.description.trim());
    return clipText(parts.join(" "));
};

// ---------- Kit ke saath jodna ----------
export const buildProductOffers = (product: SeoProduct, variant: SeoVariant | undefined, path: string): OfferInput[] => {
    const inStock = Number(product.stock ?? 0) > 0;
    type Row = { price: SeoPrice; material?: string };
    const rows: Row[] = variant
        ? (variant.price ?? []).map((price) => ({ price, material: variant.material }))
        : product.isVariable
            ? (product.variants ?? []).flatMap((v) => (v.price ?? []).map((price) => ({ price, material: v.material })))
            : (product.pricing ?? []).map((price) => ({ price }));

    return rows.flatMap(({ price, material }) => {
        const region = typeof price.region === "object" && price.region ? price.region : undefined;
        const currency = toIsoCurrency(region?.currency);
        if (!currency || !(Number(price.price) > 0)) return [];
        return [{ price: calcFinalPrice(price), currency, inStock, name: material, regionCode: region?.code, url: path }];
    });
};

export const buildProductJsonLd = (product: SeoProduct, variant: SeoVariant | undefined, path: string) =>
    productJsonLd({
        name: variant ? `${product.name} – ${capitalize(variant.material)}` : product.name,
        description: buildMetaDescription(product, variant),
        path,
        sku: product._id,
        images: getProductImages(product, variant)
            .slice(0, 10)
            .map((u) => cld(u, 1200, "f_jpg")),
        category: product.categories?.[0]?.name,
        material: variant?.material,
        offers: buildProductOffers(product, variant, path),
    });

// <Breadcrumbs items={productBreadcrumbs(product)} /> — Home khud lagta hai
export const productBreadcrumbs = (product: SeoProduct): BreadcrumbItem[] => {
    const category = product.categories?.[0];
    return [...(category ? [{ name: category.name, href: `${CATEGORY_BASE_PATH}/${category.slug}` }] : []), { name: product.name, href: buildProductPath(product.slug || product._id) }];
};