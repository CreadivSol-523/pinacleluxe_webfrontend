"use client";
import { X } from "lucide-react";
import React, { useEffect, useState } from "react";
import Button from "@/components/Button/Button";

export type SheetFilters = { badges?: string[]; colors: string[]; materials: string[] };
export type SheetProductFilters = { badge: string; category: string; material: string; color: string };

// Value valid CSS color (hex, rgb, hsl) to swatch, warna naam wala chip
const isCssColor = (v: string) => /^(#([0-9a-f]{3,8})|rgb|hsl)/i.test(v.trim());

const FilterSheet = ({
   isOpen,
   setIsSidebarOpen,
   filters = { colors: [], materials: [] },
   productFilters = { badge: "", category: "", material: "", color: "" },
   applyFilter,
}: {
   isOpen?: boolean;
   setIsSidebarOpen?: (isOpen: boolean) => void;
   filters?: SheetFilters;
   productFilters?: SheetProductFilters;
   applyFilter?: (filters: SheetProductFilters) => void;
}) => {
   const [selected, setSelected] = useState<{ color: string; material: string }>({ color: "", material: "" });

   const hasColors = (filters.colors?.length ?? 0) > 0;
   const hasMaterials = (filters.materials?.length ?? 0) > 0;
   const hasAnyFilter = hasColors || hasMaterials;

   const hasSelection = !!selected.color || !!selected.material;
   const hasApplied = !!productFilters.color || !!productFilters.material;
   const canApply = hasAnyFilter && (hasSelection || hasApplied);

   // Sheet khulne par applied color/material pehle se selected dikhao
   useEffect(() => {
      if (isOpen) setSelected({ color: productFilters.color, material: productFilters.material });
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [isOpen]);

   const handleApply = () => {
      if (!canApply) return;
      applyFilter?.({ ...productFilters, color: selected.color, material: selected.material });
      setIsSidebarOpen?.(false);
   };

   const handleClear = () => {
      setSelected({ color: "", material: "" });
      applyFilter?.({ ...productFilters, color: "", material: "" });
      setIsSidebarOpen?.(false);
   };

   return (
      <aside className={`sm:w-100 w-full h-full bg-white fixed transition-all duration-500 ${isOpen ? "sm:right-0 translate-x-0" : "sm:-right-full translate-x-full"} z-60!`}>
         <div className="p-5 flex justify-between items-center border-b border-b-gray-200">
            <h3>Filter</h3>
            <X className="cursor-pointer" onClick={() => setIsSidebarOpen?.(false)} />
         </div>

         <div className="flex flex-col items-start justify-start px-6 h-full gap-5">
            <div className="pb-5 pt-10 sm:px-15 px-4 flex flex-col items-start justify-start gap-10 h-[75vh] w-full overflow-y-scroll overflow-x-hidden">
               {hasAnyFilter ? (
                  <>
                     {hasColors && (
                        <div className="flex flex-col gap-2">
                           <h4 className="text-textBlack">Colors</h4>
                           <div className="flex items-center flex-wrap gap-2">
                              {filters.colors.map((item, i) => {
                                 const active = selected.color === item;
                                 const toggle = () => setSelected((p) => ({ ...p, color: active ? "" : item }));

                                 if (!isCssColor(item)) {
                                    return (
                                       <button key={i} type="button" onClick={toggle} className={`px-3 py-1 text-[12px] rounded-full border transition-colors ${active ? "bg-BtnBlack border-BtnBlack text-white" : "border-gray-300 text-textBlack"}`}>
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
                                 <li key={i} className={`cursor-pointer ${selected.material === item ? "list-disc font-medium" : "list-none"}`} onClick={() => setSelected((p) => ({ ...p, material: p.material === item ? "" : item }))}>
                                    {item}
                                 </li>
                              ))}
                           </ul>
                        </div>
                     )}
                  </>
               ) : (
                  <p className="text-[#8D8D8D] w-full text-center py-10">No filters available for this collection</p>
               )}
            </div>

            <div className="px-4 w-full flex gap-3">
               {(hasSelection || hasApplied) && <Button name="Clear" className="w-full" onClick={handleClear} />}
               <Button name="Apply" className={`w-full ${canApply ? "" : "opacity-50 pointer-events-none"}`} onClick={handleApply} />
            </div>
         </div>
      </aside>
   );
};

export default FilterSheet;
