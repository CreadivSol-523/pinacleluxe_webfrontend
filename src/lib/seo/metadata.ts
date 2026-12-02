// lib/seo/metadata.ts
// 1) Reusable metadata — static pages (`export const metadata = buildMetadata(...)`)
//    aur dynamic pages (`generateMetadata` ke andar `return buildMetadata(...)`) dono ke liye.
import type { Metadata } from "next";
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, LOCALE, SITE_NAME, SITE_URL, TWITTER_HANDLE } from "./config";
import { absoluteUrl, clipText } from "./utils";

export type SeoImage = string | { url: string; width?: number; height?: number; alt?: string };

export type SeoMetaInput = {
    /** Page ka title. Site name khud append hota hai (agar already na ho) */
    title: string;
    description?: string;
    /** Canonical path ya full URL: "/about", "/product/slug?material=leather" */
    path?: string;
    /** Share images (relative path ya absolute URL). Na do to DEFAULT_OG_IMAGE */
    images?: SeoImage[];
    type?: "website" | "article";
    /** true => noindex, follow (thank-you, search results, filtered pages wagaira) */
    noIndex?: boolean;
    /** true => title ko jaisa hai waisa use karo (site name append nahi hoga) */
    absoluteTitle?: boolean;
    keywords?: string[];
};

const normalizeImages = (images: SeoImage[] | undefined, fallbackAlt: string) => {
    const list = (images ?? [])
        .filter(Boolean)
        .map((img) => (typeof img === "string" ? { url: absoluteUrl(img), alt: fallbackAlt } : { ...img, url: absoluteUrl(img.url), alt: img.alt ?? fallbackAlt }));
    return list.length ? list : [{ url: absoluteUrl(DEFAULT_OG_IMAGE), width: 1200, height: 630, alt: SITE_NAME }];
};

export function buildMetadata(input: SeoMetaInput): Metadata {
    const { title, description = DEFAULT_DESCRIPTION, path = "/", images, type = "website", noIndex = false, absoluteTitle = false, keywords } = input;

    const fullTitle = absoluteTitle || title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const desc = clipText(description);
    const canonical = absoluteUrl(path);
    const ogImages = normalizeImages(images, title);

    return {
        title: { absolute: fullTitle },
        description: desc,
        ...(keywords?.length ? { keywords } : {}),
        alternates: { canonical },
        robots: { index: !noIndex, follow: true },
        openGraph: {
            type,
            siteName: SITE_NAME,
            locale: LOCALE,
            title: fullTitle,
            description: desc,
            url: canonical,
            images: ogImages,
        },
        twitter: {
            card: "summary_large_image",
            title: fullTitle,
            description: desc,
            images: ogImages.map((i) => i.url),
            ...(TWITTER_HANDLE ? { site: TWITTER_HANDLE } : {}),
        },
    };
}

// Dynamic page mein data na mile (notFound se pehle generateMetadata mein) — noindex, nofollow
export function notFoundMetadata(entity = "Page"): Metadata {
    return {
        title: { absolute: `${entity} Not Found | ${SITE_NAME}` },
        description: `The ${entity.toLowerCase()} you are looking for could not be found at ${SITE_NAME}.`,
        robots: { index: false, follow: false },
    };
}

// Root layout.tsx ke liye: `export const metadata = siteMetadata;`
// metadataBase set hone se baqi relative URLs bhi sahi domain par resolve hote hain.
export const siteMetadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
};