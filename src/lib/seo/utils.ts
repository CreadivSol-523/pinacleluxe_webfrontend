// lib/seo/utils.ts
// Pure helpers — server aur client dono mein safe.
import { SITE_URL } from "./config";

// "/about" -> "https://www.pinacleluxe.com/about" ; absolute URL ko as-is chhodta hai
export const absoluteUrl = (pathOrUrl: string = "/") => {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
};

export const slugify = (v: string) =>
    (v ?? "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

// Meta description ~158 chars par word boundary se kaat deta hai
export const clipText = (text: string, max = 158) => {
    const s = (text ?? "").replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    const cut = s.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:\s]+$/, "") + "…";
};

// Cloudinary: auto format/quality + width (non-cloudinary URL ko touch nahi karta)
export const cld = (url: string, width: number, format: "f_auto" | "f_jpg" = "f_auto") => {
    if (typeof url !== "string") return url;
    if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) return url;
    return url.replace("/image/upload/", `/image/upload/${format},q_auto,w_${width}/`);
};

// Social share (OG/Twitter): 1200x630 white-padded JPG — WhatsApp/Facebook webp aksar reject karte hain
export const cldOg = (url: string) => {
    if (typeof url !== "string") return url;
    if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) return url;
    return url.replace("/image/upload/", "/image/upload/f_jpg,q_auto,c_pad,b_white,w_1200,h_630/");
};