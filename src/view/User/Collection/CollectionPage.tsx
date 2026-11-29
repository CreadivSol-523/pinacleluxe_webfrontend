"use client";

import ProductCard from "@/components/Cards/ProductCard/ProductCard";
import MainLayout from "@/layout/MainLayout";
import HeadingSection from "@/ui/User/Category/HeadingSection/HeadingSection";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Product } from "@/Types/Collection/CollectionTypes";
import AddCartModal from "@/components/Modal/AddCartModal";
import TabsSection from "@/ui/User/Category/TabsSection/TabsSection";
import { useGetProductFilterHandler, useGetProductHandler } from "@/modals/ProductModal";
import { useParams } from "next/navigation";
import MessageModal from "@/components/MessageModal/MessageModal";
import ProductCardSkeleton from "@/components/Skeleton/Productcardskeleton/Productcardskeleton";
import { useDetectCountryHandler } from "@/modals/PaymentModal";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { getPageNumbers } from "../../../helper/GetPagesNumber";
import { useGetPublicMenuHandler } from "../../../modals/MenuModal";
import { ImagePosition, LayoutSection } from "@/Types/CollectionLayout/CollectionLayout";
import { useResolveCollectionLayoutHandler } from "../../../modals/CollectionLayoutModal";

// CMS me layout na ho (ya inactive ho) to ye chalega: bilkul pehle jaisa page
const DEFAULT_SECTIONS: LayoutSection[] = [
   { kind: "grid", count: 8 },
   { kind: "spotlight", count: 4 },
   { kind: "grid", count: 8 },
];
const DEFAULT_SPOTLIGHT_IMAGE = "/Dummy/PersonImage.png";

const GRID_CLS = "grid max-[600px]:grid-cols-1! max-[850px]:grid-cols-2! md:grid-cols-3 lg:grid-cols-4 lg:gap-x-2 gap-x-4 gap-y-21.25";

const CollectionPage = () => {
   const [currentPage, setCurrentPage] = useState(1);
   const [productFilters, setProductFilters] = useState<{ badge: string; category: string; material: string; color: string }>({
      badge: "",
      category: "",
      material: "",
      color: "",
   });
   const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
   const [openModal, setOpenModal] = useState<boolean>(false);
   const [countryCode, setCountryCode] = useState<string>("");
   const [isFilter, setIsFilter] = useState(false);

   const { id } = useParams();

   const { data: menuResponse, isLoading: menuLoading } = useGetPublicMenuHandler();

   const checkIfIdIsType = menuResponse?.data?.some((item) => item.type?.includes(id as any)) ?? false;

   const isMenuReady = !menuLoading && !!menuResponse;

   // Layout (CMS): category ho to category, warna type
   const { layout, isLoading: layoutLoading } = useResolveCollectionLayoutHandler({
      category: checkIfIdIsType ? "" : (id as string),
      type: checkIfIdIsType ? (id as string) : "",
      enabled: isMenuReady,
   });

   const sections: LayoutSection[] = layout?.sections?.length ? layout.sections : DEFAULT_SECTIONS;

   // Ek page par utne products jitne sections ka total hai
   const pageLimit = useMemo(() => sections.reduce((sum, s) => sum + (Number(s.count) || 0), 0) || 20, [sections]);

   // Page/layout/filter badle to pehle page se shuru karo
   useEffect(() => {
      setCurrentPage(1);
   }, [id, pageLimit, productFilters]);

   const isLayoutReady = isMenuReady && !layoutLoading;

   // Detect Country
   const { location: detectedLocation } = useDetectCountryHandler();

   // Get Product API (layout aane ke baad, taake limit ek hi baar sahi jaye)
   const { data, isLoading } = useGetProductHandler({
      limit: pageLimit,
      page: currentPage,
      badge: productFilters.badge,
      material: productFilters.material,
      color: productFilters.color,
      category: checkIfIdIsType ? "" : (id as any),
      regionCode: countryCode,
      type: checkIfIdIsType ? (id as any) : "",
      enabled: isLayoutReady,
   });

   // Get Product Filter API
   const { productFilterdata } = useGetProductFilterHandler(isMenuReady && !checkIfIdIsType ? (id as string) : "", isMenuReady && checkIfIdIsType ? (id as string) : "", isMenuReady);

   const products = data?.products ?? [];
   const totalProducts = (data as any)?.pagination.total ?? 0;
   const totalPages = Math.ceil(totalProducts / ((data as any)?.pagination.limit ?? pageLimit));
   const isPageLoading = isLoading || !isLayoutReady;

   const handlePrevious = () => {
      if (currentPage > 1) setCurrentPage(currentPage - 1);
   };

   const handleNext = () => {
      if (currentPage < totalPages) setCurrentPage(currentPage + 1);
   };

   // Sync detected country from Redux Payment query
   useEffect(() => {
      if (detectedLocation) {
         setCountryCode(detectedLocation.countryCode);
      }
   }, [detectedLocation]);

   const uniqueBadges = ["All", ...(productFilterdata?.filters.badges ?? [])];

   const renderCard = (item: Product) => <ProductCard key={item._id} data={item} AddCartDetail={(p) => setSelectedProduct(p)} isCart={(value) => setOpenModal(value)} />;

   // Section ki image: pehle uski apni image, warna purane fallbacks (sirf spotlight ke liye)
   const anySectionImage = sections.some((s) => !!s.image);
   const getSectionImage = (s: LayoutSection): string => {
      if (s.image) return s.image;
      if (s.kind !== "spotlight") return "";
      if (!layout) return DEFAULT_SPOTLIGHT_IMAGE; // default layout
      return anySectionImage ? "" : layout.image || ""; // purana layout: top-level image
   };

   // Products ko sections me baanto
   let cursor = 0;
   const renderedSections = sections.map((s, i) => {
      const count = Number(s.count) || 0;
      const slice = products.slice(cursor, cursor + count);
      cursor += count;
      if (slice.length === 0) return null;

      const image = getSectionImage(s);

      // Image nahi: normal grid
      if (!image) {
         return (
            <section key={i}>
               <div className={GRID_CLS}>{slice.map(renderCard)}</div>
            </section>
         );
      }

      const position: ImagePosition = s.imagePosition ?? "center";

      // Height products ki taraf se aati hai (stretch), image ki apni size se nahi: fill + object-cover
      const imageBlock = (
         <div className="relative overflow-hidden max-lg:order-first max-lg:mx-auto max-lg:w-full max-lg:max-w-md lg:col-span-2 lg:min-h-125">
            <Image src={image} alt={layout?.label || "Collection image"} width={0} height={0} sizes="(min-width: 1024px) 50vw, (min-width: 448px) 448px, 100vw" className="block h-auto w-full object-cover lg:absolute lg:inset-0 lg:h-full" />
         </div>
      );

      // CENTER: image beech me, products dono taraf
      if (position === "center") {
         const half = Math.ceil(slice.length / 2);
         const left = slice.slice(0, half);
         const right = slice.slice(half);

         return (
            <section key={i} className="grid max-lg:grid-cols-1! lg:grid-cols-4 lg:gap-x-2 gap-x-4 max-[600px]:gap-x-0 gap-y-21.25 lg:items-stretch">
               <div className="flex gap-y-21.25 lg:flex-col max-[600px]:flex-col! lg:gap-x-0 gap-x-4">{left.map(renderCard)}</div>
               {imageBlock}
               <div className="flex gap-y-21.25 lg:flex-col max-[600px]:flex-col! lg:gap-x-0 gap-x-4">{right.map(renderCard)}</div>
            </section>
         );
      }

      // LEFT / RIGHT: image ek taraf, products dusri taraf 2-column grid me
      const productsBlock = <div className="lg:col-span-2 grid max-[600px]:grid-cols-1 grid-cols-2 gap-x-4 lg:gap-x-2 lg:gap-y-21.25 gap-y-15.25 content-start">{slice.map(renderCard)}</div>;

      return (
         <section key={i} className="grid max-lg:grid-cols-1! lg:grid-cols-4 lg:gap-x-2 gap-y-21.25 lg:items-stretch">
            {position === "left" ? (
               <>
                  {imageBlock}
                  {productsBlock}
               </>
            ) : (
               <>
                  {productsBlock}
                  {imageBlock}
               </>
            )}
         </section>
      );
   });

   return (
      <MainLayout isFilter={isFilter} setIsFilter={setIsFilter} filters={{ colors: productFilterdata?.filters.colors || [], materials: productFilterdata?.filters.materials || [] }} productFilters={productFilters} applyFilter={setProductFilters}>
         <div className="flex flex-col relative lg:px-10 px-5 pt-17.5 gap-16 pb-21.25 ">
            <HeadingSection />
            <TabsSection
               isFilter={isFilter}
               setIsFilter={setIsFilter}
               filters={{ badges: uniqueBadges, colors: productFilterdata?.filters.colors || [], materials: productFilterdata?.filters.materials || [] }}
               productFilters={productFilters}
               applyFilter={setProductFilters}
               totalProducts={totalProducts}
            />

            {/* // If there is no Products */}
            {products.length === 0 && !isPageLoading && (
               <MessageModal title="No Matching Products" message="No products match your selected filters. Refine your search or explore our full collection." actionLabel="Clear Filters" onAction={() => setProductFilters({ badge: "", category: "", color: "", material: "" })} />
            )}

            {/* If API is loading */}
            {products.length === 0 && isPageLoading && (
               <div className={GRID_CLS}>
                  {Array(8)
                     .fill(0)
                     .map((_, i) => (
                        <ProductCardSkeleton key={i} />
                     ))}
               </div>
            )}

            {renderedSections}

            {totalPages > 1 && (
               <Pagination>
                  <PaginationContent>
                     <PaginationItem>
                        <PaginationPrevious onClick={handlePrevious} className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} />
                     </PaginationItem>

                     {getPageNumbers({ currentPage, totalPages }).map((page, i) =>
                        page === "ellipsis" ? (
                           <PaginationItem key={`ellipsis-${i}`}>
                              <PaginationEllipsis />
                           </PaginationItem>
                        ) : (
                           <PaginationItem key={page}>
                              <PaginationLink isActive={page === currentPage} onClick={() => setCurrentPage(page)} className="cursor-pointer">
                                 {page}
                              </PaginationLink>
                           </PaginationItem>
                        ),
                     )}

                     <PaginationItem>
                        <PaginationNext onClick={handleNext} className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} />
                     </PaginationItem>
                  </PaginationContent>
               </Pagination>
            )}
         </div>
         <AddCartModal openModal={openModal} selectedProduct={selectedProduct} setOpenModal={setOpenModal} />
      </MainLayout>
   );
};

export default CollectionPage;
