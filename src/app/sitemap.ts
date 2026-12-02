// app/sitemap.ts
import type { MetadataRoute } from "next";
import { CATEGORY_BASE_PATH } from "@/lib/seo/config";
import { absoluteUrl, slugify } from "@/lib/seo/utils";
import { buildProductUrl, type SeoProduct } from "@/lib/seo/product";

export const revalidate = 3600;

const STATIC_PAGES = [
    { path: "/", priority: 1 },
    { path: "/our-stories", priority: 0.7 },
    { path: "/about-us", priority: 0.6 },
    { path: "/contact-us", priority: 0.6 },
    { path: "/frequently-asked-questions", priority: 0.5 },
    { path: "/privacy-policy", priority: 0.3 },
];

type ListResponse = {
    products?: (SeoProduct & { updatedAt?: string })[];
    pagination?: { total?: number };
};

type CategoryNode = {
    _id: string;
    slug: string;
    isActive?: boolean;
    updatedAt?: string;
    children?: CategoryNode[];
};

type CategoryResponse = {
    categories?: CategoryNode[];
    pagination?: { total?: number; pages?: number };
};

const BASE = process.env.NEXT_PUBLIC_PORT || "";

const listUrl = (page: number, limit: number) => `${BASE}/api/product?limit=${limit}&page=${page}`;

async function getAllProducts() {
    const all: NonNullable<ListResponse["products"]> = [];
    try {
        for (let page = 1; page <= 50; page++) {
            const res = await fetch(listUrl(page, 100), { next: { revalidate: 3600 } });
            if (!res.ok) break;
            const json = (await res.json()) as ListResponse;
            const batch = json.products ?? [];
            all.push(...batch);
            if (batch.length === 0 || all.length >= (json.pagination?.total ?? 0)) break;
        }
    } catch {
        // sitemap kabhi crash na kare
    }
    return all;
}

// Parent + children dono flatten karke active categories return karta hai
async function getAllCategories() {
    const flat: { slug: string; updatedAt?: string }[] = [];

    const walk = (nodes: CategoryNode[]) => {
        for (const c of nodes) {
            if (c.isActive !== false && c.slug) flat.push({ slug: c.slug, updatedAt: c.updatedAt });
            if (c.children?.length) walk(c.children);
        }
    };

    try {
        // Response paginated hai (limit default 10), isliye saare pages loop karte hain
        for (let page = 1; page <= 20; page++) {
            const res = await fetch(`${BASE}/api/category/?page=${page}&limit=100`, { next: { revalidate: 3600 } });
            if (!res.ok) break;
            const json = (await res.json()) as CategoryResponse;
            walk(json.categories ?? []);
            if (page >= (json.pagination?.pages ?? 1)) break;
        }
    } catch {
        // sitemap kabhi crash na kare
    }

    // Duplicate slugs hata do
    return Array.from(new Map(flat.map((c) => [c.slug, c])).values());
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [products, categories] = await Promise.all([getAllProducts(), getAllCategories()]);
    const now = new Date();

    // 1) Static pages
    const entries: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
        url: absoluteUrl(p.path),
        lastModified: now,
        changeFrequency: "monthly",
        priority: p.priority,
    }));

    // 2) Collections — category API se (parent + sub-categories)
    for (const c of categories) {
        entries.push({
            url: absoluteUrl(`${CATEGORY_BASE_PATH}/${c.slug}`),
            lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
            changeFrequency: "weekly",
            priority: 0.8,
        });
    }

    // 3) Products (+ har material ka apna URL)
    for (const p of products) {
        if (!p.slug) continue;
        const lastModified = p.updatedAt ? new Date(p.updatedAt) : now;
        entries.push({ url: buildProductUrl(p.slug), lastModified, changeFrequency: "weekly", priority: 0.8 });

        for (const v of p.isVariable ? (p.variants ?? []) : []) {
            if (v.material) entries.push({ url: buildProductUrl(p.slug, slugify(v.material)), lastModified, changeFrequency: "weekly", priority: 0.7 });
        }
    }

    return entries;
}