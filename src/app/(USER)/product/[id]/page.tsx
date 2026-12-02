// app/product/[id]/page.tsx
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense, cache } from "react";
import type { Metadata } from "next";
import ProductPage from "@/view/User/Product/ProductPage";
import { buildMetadata, notFoundMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/lib/seo/jsonld";
import { cldOg, slugify } from "@/lib/seo/utils";
import { buildMetaDescription, buildMetaTitle, buildProductJsonLd, buildProductPath, getActiveVariant, getProductImages, productBreadcrumbs, type SeoProduct } from "@/lib/seo/product";
import Breadcrumbs from "../../../../lib/seo/Breadcrumbs";

type Props = {
   params: Promise<{ id: string }>;
   searchParams: Promise<{ material?: string | string[] }>;
};

// Ek hi request mein generateMetadata + page dono ke liye sirf ek API call
const getProduct = cache(async (slug: string): Promise<SeoProduct | null> => {
   try {
      const baseUrl = process.env.NEXT_PUBLIC_PORT || "";
      const res = await fetch(`${baseUrl}/api/product/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
      if (!res.ok) return null;
      const data = await res.json();
      return (data?.product as SeoProduct) ?? null;
   } catch {
      return null;
   }
});

// Active variant + canonical decision ek jagah
const resolveVariant = (product: SeoProduct, materialParam?: string | string[]) => {
   const material = Array.isArray(materialParam) ? materialParam[0] : materialParam;
   const matched = getActiveVariant(product, material);
   const defaultVariant = product.isVariable ? product.variants?.[0] : undefined;
   // Base URL (bina ?material) pe default variant dikhta hai; ?material=<valid> ka apna self-canonical
   // Invalid ?material=foo => matched undefined => canonical base URL
   return {
      variant: matched ?? defaultVariant,
      isDefault: !matched,
      materialSlug: matched ? slugify(matched.material) : undefined,
   };
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
   const { id } = await params;
   const { material } = await searchParams;
   const product = await getProduct(id);

   if (!product) return notFoundMetadata("Product");

   const { variant, isDefault, materialSlug } = resolveVariant(product, material);
   const textVariant = isDefault ? undefined : variant; // base URL ke title/description mein material suffix nahi

   return buildMetadata({
      title: buildMetaTitle(product, textVariant),
      absoluteTitle: true, // buildMetaTitle mein site name pehle se hai
      description: buildMetaDescription(product, textVariant),
      path: buildProductPath(product.slug || id, materialSlug),
      images: getProductImages(product, variant)
         .slice(0, 4)
         .map((url) => ({ url: cldOg(url), width: 1200, height: 630, alt: product.name })),
   });
}

export default async function Page({ params, searchParams }: Props) {
   const { id } = await params;
   const { material } = await searchParams;
   const product = await getProduct(id);

   if (!product) notFound();

   const { variant, materialSlug } = resolveVariant(product, material);
   const path = buildProductPath(product.slug || id, materialSlug);

   // Agar URL mein slug ki jagah _id (ya purani slug) aayi ho to canonical slug par 301
   if (product.slug && product.slug !== id) permanentRedirect(path);

   return (
      <>
         <JsonLd data={buildProductJsonLd(product, variant, path)} />
         {/* Sirf schema server par; visible breadcrumb SingleProductSection ke andar hai (usi items se) */}
         <Breadcrumbs items={productBreadcrumbs(product)} visual={false} />
         {/* ProductPage client component hai jo useSearchParams use karta hai (via SingleProductSection) */}
         <Suspense fallback={null}>
            <ProductPage />
         </Suspense>
      </>
   );
}
