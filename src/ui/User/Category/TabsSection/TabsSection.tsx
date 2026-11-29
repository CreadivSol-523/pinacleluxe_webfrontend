"use client";
import { ArrowUpDown, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button/Button";

// Value valid CSS color hai (hex, rgb, hsl) to swatch dikhao, warna naam wala chip
const isCssColor = (v: string) => /^(#([0-9a-f]{3,8})|rgb|hsl)/i.test(v.trim());

const TabsSection = ({
   isFilter,
   setIsFilter,
   filters,
   productFilters,
   applyFilter,
   totalProducts,
}: {
   isFilter: boolean;
   setIsFilter: (value: boolean) => void;
   filters: { badges: string[]; colors: string[]; materials: string[] };
   productFilters: { badge: string; category: string; material: string; color: string };
   applyFilter: (filters: any) => void;
   totalProducts?: number; // optional: "20 products" dikhane ke liye
}) => {
   const [selectedFilter, setSelectedFilter] = useState<{ color: string; material: string }>({ color: "", material: "" });

   const scrollRef = useRef<HTMLDivElement>(null);
   const stickyRef = useRef<HTMLDivElement>(null);

   const hasColors = (filters.colors?.length ?? 0) > 0;
   const hasMaterials = (filters.materials?.length ?? 0) > 0;
   const hasAnyFilter = hasColors || hasMaterials;

   const hasSelection = !!selectedFilter.color || !!selectedFilter.material;
   const hasApplied = !!productFilters.color || !!productFilters.material;
   const appliedCount = (productFilters.color ? 1 : 0) + (productFilters.material ? 1 : 0);

   const isTabActive = (tab: string) => (tab === "All" ? productFilters.badge === "" : productFilters.badge === tab);

   // Active pill ko scroll row me beech me le aao (mobile par important)
   useEffect(() => {
      const active = scrollRef.current?.querySelector<HTMLElement>('[data-active="true"]');
      active?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
   }, [productFilters.badge]);

   // Sheet kholne par applied color/material pehle se selected dikhao
   useEffect(() => {
      if (isFilter) setSelectedFilter({ color: productFilters.color, material: productFilters.material });
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [isFilter]);

   useEffect(() => {
      if (!isFilter) {
         document.body.style.overflow = "auto";
         return;
      }

      const el = stickyRef.current;
      const isDesktopSticky = window.matchMedia("(min-width: 640px)").matches; // sm: breakpoint jahan sticky/filter active hote hain

      let needsScroll = false;

      if (el && isDesktopSticky) {
         const rect = el.getBoundingClientRect();
         const stickyTop = parseFloat(getComputedStyle(el).top) || 0;

         // agar element abhi apni sticky-top position par "stuck" nahi hua (yani abhi neeche hai)
         needsScroll = rect.top > stickyTop + 1;

         if (needsScroll) {
            window.scrollBy({ top: rect.top - stickyTop, behavior: "smooth" });
         }
      }

      const lockScroll = () => {
         document.body.style.overflow = "hidden";
      };

      if (needsScroll) {
         // scroll animation complete hone ke baad hi body scroll lock karo,
         // warna overflow:hidden lagte hi smooth-scroll beech mein cut ho jayegi
         window.addEventListener("scrollend", lockScroll, { once: true });
      } else {
         lockScroll();
      }

      return () => {
         window.removeEventListener("scrollend", lockScroll);
         document.body.style.overflow = "auto";
      };
   }, [isFilter]);

   const handleApplyFilter = () => {
      if (!hasSelection && !hasApplied) return; // na kuch select hai, na kuch applied
      applyFilter({ ...productFilters, material: selectedFilter.material, color: selectedFilter.color });
      setIsFilter(false);
   };

   const handleClearFilter = () => {
      setSelectedFilter({ color: "", material: "" });
      applyFilter({ ...productFilters, material: "", color: "" });
      setIsFilter(false);
   };

   // Lage hue filter ka chip (✕ se hatao)
   const AppliedChip = ({ label, onRemove, swatch }: { label: string; onRemove: () => void; swatch?: string }) => (
      <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 text-[12px] rounded-full bg-gray-100 text-textBlack">
         {swatch && <span className="w-3 h-3 rounded-full border border-black/10 shrink-0" style={{ background: swatch }} />}
         {label}
         <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className="w-4.5 h-4.5 flex items-center justify-center rounded-full text-[#5E5F60] hover:bg-black/10 transition-colors">
            <X size={12} />
         </button>
      </span>
   );

   return (
      <div ref={stickyRef} className={`sm:sticky relative z-50! top-17.5  bg-white`}>
         <div className="w-full flex flex-col gap-3 pt-4 ">
            <div className="flex md:items-center justify-between max-md:flex-col max-md:gap-3 py-2 bg-white">
               {/* Pills: ek line, scroll. Mobile par screen ke kinare tak */}
               <div ref={scrollRef} className="flex flex-nowrap items-center gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:-mx-5 max-md:px-5 xl:max-w-200 lg:max-w-130 md:max-w-100 max-w-none">
                  {filters.badges.map((tab, i) => {
                     const active = isTabActive(tab);
                     return (
                        <button
                           key={i}
                           type="button"
                           data-active={active}
                           aria-pressed={active}
                           onClick={() => applyFilter(tab === "All" ? { ...productFilters, badge: "" } : { ...productFilters, badge: tab })}
                           className={`shrink-0 cursor-pointer active:scale-[0.98] py-1.5 px-5 rounded-full border transition-colors duration-200 ${active ? "border-BtnBlack bg-BtnBlack" : "border-gray-300 bg-white hover:border-BtnBlack"}`}
                        >
                           <span className={`${active ? "text-white" : "text-textBlack"} fontInterMedium! text-[13px] tracking-wide whitespace-nowrap`}>{tab}</span>
                        </button>
                     );
                  })}
               </div>

               {/* Count + Sort + Filter */}
               <div className="flex items-center justify-between md:justify-end gap-4 sm:gap-6">
                  <p className="text-[12px] text-[#8D8D8D]">{typeof totalProducts === "number" ? `${totalProducts} ${totalProducts === 1 ? "product" : "products"}` : ""}</p>

                  <div className="flex items-center gap-2">
                     <button type="button" className="flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] sm:text-[13px] text-[#5E5F60] border border-gray-300 rounded-full hover:border-BtnBlack hover:text-textBlack transition-colors">
                        <ArrowUpDown size={14} />
                        Sort
                     </button>

                     <button
                        type="button"
                        onClick={() => setIsFilter(!isFilter)}
                        aria-expanded={isFilter}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] sm:text-[13px] border rounded-full transition-colors ${isFilter ? "border-BtnBlack bg-BtnBlack text-white" : "border-gray-300 text-[#5E5F60] hover:border-BtnBlack hover:text-textBlack"}`}
                     >
                        <SlidersHorizontal size={14} />
                        Filter
                        {appliedCount > 0 && <span className={`min-w-4.5 h-4.5 px-1 rounded-full text-[10px] leading-none flex items-center justify-center ${isFilter ? "bg-white text-BtnBlack" : "bg-BtnBlack text-white"}`}>{appliedCount}</span>}
                     </button>
                  </div>
               </div>
            </div>

            {/* Lage hue filters */}
            {hasApplied && (
               <div className="flex flex-wrap items-center gap-2 pb-1">
                  <span className="text-[12px] text-[#8D8D8D]">Applied:</span>
                  {productFilters.color && <AppliedChip label={productFilters.color} swatch={isCssColor(productFilters.color) ? productFilters.color : undefined} onRemove={() => applyFilter({ ...productFilters, color: "" })} />}
                  {productFilters.material && <AppliedChip label={productFilters.material} onRemove={() => applyFilter({ ...productFilters, material: "" })} />}
                  <button type="button" onClick={() => applyFilter({ ...productFilters, color: "", material: "" })} className="text-[12px] text-[#5E5F60] underline underline-offset-2 hover:text-textBlack ml-1">
                     Clear all
                  </button>
               </div>
            )}

            <div className="w-full h-px bg-gray-200" />
         </div>

         <div className={`${isFilter ? "max-h-200 opacity-100" : "max-h-0 opacity-0"} max-sm:hidden   pb-10 flex flex-col gap-4 overflow-hidden transition-all duration-400 bg-white absolute z-70! sm:top-full top-0 right-full left-0 w-full`}>
            <div className="flex items-center justify-between p-5 border-b border-gray-200">
               <h2 className="text-headingColor">Filters</h2>
               <X className="text-textBlack cursor-pointer" size={30} onClick={() => setIsFilter(false)} />
            </div>

            {hasAnyFilter ? (
               <div className="pb-5 xl:pt-12 pt-6 sm:px-15 px-4 flex max-sm:flex-col items-start sm:justify-around justify-start max-sm:gap-10 flex-wrap">
                  {hasColors && (
                     <div className="flex flex-col gap-2">
                        <h4 className="text-textBlack">Colors</h4>
                        <div className="flex items-center flex-wrap gap-2">
                           {filters.colors.map((item, i) => {
                              const active = selectedFilter.color === item;
                              const toggle = () => setSelectedFilter({ ...selectedFilter, color: active ? "" : item });

                              // CSS color nahi (e.g. "Midnight Black") to text chip
                              if (!isCssColor(item)) {
                                 return (
                                    <button key={i} type="button" onClick={toggle} className={`px-3 py-1 text-[12px] rounded-full border transition-colors ${active ? "bg-BtnBlack border-BtnBlack text-white" : "border-gray-300 text-textBlack hover:border-gray-500"}`}>
                                       {item}
                                    </button>
                                 );
                              }

                              return active ? (
                                 <div key={i} onClick={toggle} title={item} className="w-6 h-6 border-2 border-gray-500 cursor-pointer rounded-full flex items-center justify-center">
                                    <div className="w-4 h-4 rounded-full" style={{ background: item }} />
                                 </div>
                              ) : (
                                 <div key={i} onClick={toggle} title={item} className="w-6 h-6 cursor-pointer rounded-full border border-black/10" style={{ background: item }} />
                              );
                           })}
                        </div>
                     </div>
                  )}

                  {hasMaterials && (
                     <div className="flex flex-col gap-2">
                        <h4 className="text-textBlack">Material</h4>
                        <ul className="flex flex-col gap-3">
                           {filters.materials.map((item, i) => (
                              <li key={i} className={`cursor-pointer ${selectedFilter.material === item ? "list-disc font-medium" : "list-none"}`} onClick={() => setSelectedFilter({ ...selectedFilter, material: selectedFilter.material === item ? "" : item })}>
                                 {item}
                              </li>
                           ))}
                        </ul>
                     </div>
                  )}
               </div>
            ) : (
               <div className="py-12 text-center">
                  <p className="text-[#8D8D8D]">No filters available for this collection</p>
               </div>
            )}

            <div className="px-4 flex gap-3">
               {(hasSelection || hasApplied) && <Button name="Clear" className="w-full" onClick={handleClearFilter} />}
               <Button name="Apply" className={`w-full ${!hasAnyFilter || (!hasSelection && !hasApplied) ? "opacity-50 pointer-events-none" : ""}`} onClick={handleApplyFilter} />
            </div>
         </div>

         <div className={`${isFilter ? "sm:h-screen h-[300vh]" : "h-0 opacity-0 pointer-events-none"} transition-all duration-300 bg-black/20 absolute z-60! sm:top-full -top-100  left-1/2 -translate-x-1/2 w-screen`}></div>
      </div>
   );
};

export default TabsSection;
