// components/SEO/Breadcrumbs.tsx
// 3) Reusable breadcrumbs — visible nav + BreadcrumbList JSON-LD ek hi items se (dono hamesha sync).
// Hook nahi hai, isliye server aur client dono components mein use ho sakta hai.
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd, breadcrumbJsonLd, normalizeBreadcrumbs, type BreadcrumbItem } from "@/lib/seo/jsonld";

type BreadcrumbsProps = {
   /** Home ke baad ke items. Aakhri item = current page (link nahi banta) */
   items: BreadcrumbItem[];
   /** Shuru mein "Home" khud lagao (default true) */
   includeHome?: boolean;
   homeLabel?: string;
   /** Visible breadcrumb dikhao (default true). false => sirf JSON-LD */
   visual?: boolean;
   /** JSON-LD render karo (default true). false => sirf visible nav */
   schema?: boolean;
   separator?: ReactNode;
   className?: string;
   listClassName?: string;
   linkClassName?: string;
   currentClassName?: string;
};

export function Breadcrumbs({ items, includeHome = true, homeLabel = "Home", visual = true, schema = true, separator = "/", className, listClassName = "flex flex-wrap items-center gap-1.5", linkClassName, currentClassName }: BreadcrumbsProps) {
   const list = normalizeBreadcrumbs(items, includeHome, homeLabel);

   return (
      <>
         {schema && <JsonLd data={breadcrumbJsonLd(list)} />}
         {visual && (
            <nav aria-label="Breadcrumb" className={className}>
               <ol className={listClassName}>
                  {list.map((item, i) => {
                     const isLast = i === list.length - 1;
                     return (
                        <li key={`${item.name}-${i}`} className="flex items-center gap-1.5">
                           {isLast || !item.href ? (
                              <span aria-current={isLast ? "page" : undefined} className={currentClassName}>
                                 {item.name}
                              </span>
                           ) : (
                              <Link href={item.href} className={linkClassName}>
                                 {item.name}
                              </Link>
                           )}
                           {!isLast && <span aria-hidden="true">{separator}</span>}
                        </li>
                     );
                  })}
               </ol>
            </nav>
         )}
      </>
   );
}

export default Breadcrumbs;
