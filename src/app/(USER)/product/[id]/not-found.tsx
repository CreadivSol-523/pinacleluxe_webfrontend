// app/product/[slug]/not-found.tsx
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import MainLayout from "../../../../layout/MainLayout";

const CATEGORIES = [
   { name: "Totes", href: "/collection/totes" },
   { name: "Jewelry", href: "/collection/jewelry" },
   { name: "Shoulder Bags", href: "/collection/shoulder-bags" },
   { name: "Small Leather Goods", href: "/collection/small-leather-goods" },
];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]";

export default function ProductNotFound() {
   return (
      <MainLayout isFooter={false} isHeader={false}>
         <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            {/* Image slot — same warm panel the product gallery uses, with an empty tote and a tag that has no name */}
            <div className="bg-staticSecondaryBG flex items-center justify-center h-[70vw] max-h-130 lg:h-[calc(100dvh-10.5rem)] lg:max-h-180 lg:min-h-120">
               <svg viewBox="0 0 400 480" role="img" aria-label="An empty tote bag with a tag showing a question mark" className="h-[85%] w-auto">
                  <ellipse cx="200" cy="438" rx="120" ry="10" fill="#141414" opacity="0.06" />
                  <g fill="none" stroke="#323334" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     {/* handles */}
                     <path d="M150 190C150 80 250 80 250 190" />
                     <path d="M172 190C172 120 228 120 228 190" />
                     {/* body */}
                     <path d="M108 190H292L312 404Q313 424 293 424H107Q87 424 88 404Z" />
                     {/* zipper stitch */}
                     <path d="M108 208H292" strokeDasharray="2 6" />
                  </g>
                  {/* hanging tag */}
                  <g className="pl-nf-tag">
                     <path d="M222 156C226 175 220 195 224 222" fill="none" stroke="#C9A659" strokeWidth="1.5" strokeLinecap="round" />
                     <rect x="204" y="212" width="40" height="56" rx="4" fill="#141414" />
                     <circle cx="224" cy="223" r="3" fill="#F8F3F0" />
                     <text x="224" y="256" textAnchor="middle" fontSize="22" fill="#C9A659" className="fontInterSemiBold">
                        ?
                     </text>
                  </g>
               </svg>
            </div>

            {/* Content */}
            <div className="max-w-xl">
               <nav aria-label="Breadcrumb" className="text-xs text-[#5E5F60] fontInterRegular flex items-center gap-1.5">
                  <Link href="/" className={`hover:text-black hover:underline ${focusRing}`}>
                     Home
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span className="text-textBlack" aria-current="page">
                     Product not found
                  </span>
               </nav>

               <h1 className="fontInterMedium text-headingColor text-3xl md:text-[40px] leading-tight tracking-tight mt-5">We couldn&apos;t find this product</h1>

               <p className="fontInterRegular text-sm leading-relaxed text-[#5E5F60] mt-4 max-w-md">The link may be outdated, or this piece has been removed or sold out. Check the address, or keep browsing from here.</p>

               <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link href="/collection/new-arrivals" className={`fontInterSemiBold bg-BtnBlack text-white text-sm h-11 px-8 inline-flex items-center justify-center hover:bg-black/85 transition-colors ${focusRing}`}>
                     Shop new arrivals
                  </Link>
                  <Link href="/" className={`fontInterMedium text-textBlack text-sm h-11 px-7 rounded-full border border-textBlack inline-flex items-center justify-center hover:bg-staticSecondaryBG transition-colors ${focusRing}`}>
                     Back to home
                  </Link>
               </div>

               {/* Category rows — same row style as the FAQ list on the product page */}
               <div className="mt-12">
                  <p className="fontInterSemiBold text-sm text-headingColor mb-3">Or browse a category</p>
                  <ul className="border-t border-gray-200">
                     {CATEGORIES.map((c) => (
                        <li key={c.href} className="border-b border-gray-200">
                           <Link href={c.href} className={`group flex items-center justify-between py-4 text-sm fontInterMedium text-textBlack ${focusRing}`}>
                              <span className="group-hover:underline">{c.name}</span>
                              <ChevronRight size={16} className="text-gray-500 shrink-0 transition-transform group-hover:translate-x-0.5" />
                           </Link>
                        </li>
                     ))}
                  </ul>
               </div>
            </div>
         </div>

         {/* One quiet motion: the tag sways slowly. Disabled for reduced-motion users. */}
         <style>{`
            @keyframes pl-nf-swing {
               0%, 100% { transform: rotate(-3deg); }
               50% { transform: rotate(3deg); }
            }
            .pl-nf-tag {
               transform-origin: 222px 156px;
               animation: pl-nf-swing 4s ease-in-out infinite;
            }
            @media (prefers-reduced-motion: reduce) {
               .pl-nf-tag { animation: none; }
            }
         `}</style>
      </MainLayout>
   );
}
