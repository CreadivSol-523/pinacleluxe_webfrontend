"use client";

import { useMemo, useState } from "react";
import { useGetCategoryHandler } from "@/modals/CategoryModal";
import { useGetMenuTypesHandler } from "@/modals/MenuModal";
import { CollectionLayout, LayoutKind } from "@/Types/CollectionLayout/CollectionLayout";
import { useGetCollectionLayoutsHandler } from "../../../modals/CollectionLayoutModal";
import CollectionLayoutModal from "../../../components/Modal/CollectionLayoutModal";

type CategoryNode = { _id: string; name: string; slug: string; children?: CategoryNode[] };

export interface LayoutTarget {
   kind: LayoutKind;
   key: string; // menu type ya category slug
   label: string;
}

const flattenCategories = (nodes: CategoryNode[] = [], parent = ""): LayoutTarget[] =>
   nodes.flatMap((c) => {
      const label = parent ? `${parent} › ${c.name}` : c.name;
      return [{ kind: "category" as const, key: c.slug.toLowerCase(), label }, ...flattenCategories(c.children ?? [], label)];
   });

type Filter = "all" | "type" | "category";

export default function AdminCollectionLayoutPage() {
   const { data: layoutsRes, isLoading: layoutsLoading } = useGetCollectionLayoutsHandler();
   const { data: categoryData, isLoading: categoriesLoading } = useGetCategoryHandler();
   const { data: menuTypesRes } = useGetMenuTypesHandler();

   const [filter, setFilter] = useState<Filter>("all");
   const [search, setSearch] = useState("");
   const [editing, setEditing] = useState<LayoutTarget | null>(null);

   // Menu types + flattened categories, saved layouts ke saath merge
   const rows = useMemo(() => {
      const saved = new Map<string, CollectionLayout>();
      (layoutsRes?.data ?? []).forEach((l) => saved.set(`${l.kind}:${l.key}`, l));

      const types: LayoutTarget[] = ((menuTypesRes as any)?.data ?? []).map((t: { label: string; type: string }) => ({
         kind: "type" as const,
         key: String(t.type).toLowerCase(),
         label: t.label,
      }));
      const categories = flattenCategories((categoryData?.categories ?? []) as CategoryNode[]);

      return [...types, ...categories].map((t) => ({ target: t, layout: saved.get(`${t.kind}:${t.key}`) ?? null }));
   }, [layoutsRes, menuTypesRes, categoryData]);

   const visible = rows.filter((r) => (filter === "all" || r.target.kind === filter) && (!search.trim() || r.target.label.toLowerCase().includes(search.trim().toLowerCase())));

   const editingLayout = editing ? (rows.find((r) => r.target.kind === editing.kind && r.target.key === editing.key)?.layout ?? null) : null;

   const loading = layoutsLoading || categoriesLoading;

   return (
      <div className="flex flex-col gap-6 p-4 sm:p-8">
         <div>
            <h1 className="font-serif text-[26px] sm:text-[32px] font-semibold text-headingColor">Collection Layout</h1>
            <p className="text-[13px] text-[#5E5F60] mt-1">Choose how each collection page is arranged. Pages without a custom layout use the default (8 + spotlight + 8).</p>
         </div>

         {/* Filters */}
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-2">
               {(["all", "type", "category"] as Filter[]).map((f) => (
                  <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 text-[12px] rounded-full border transition-colors ${filter === f ? "bg-primaryBG text-[#B8975A] border-primaryBG" : "border-[#B8975A]/20 text-[#5E5F60] hover:text-headingColor"}`}>
                     {f === "all" ? "All" : f === "type" ? "Menu types" : "Categories"}
                  </button>
               ))}
            </div>
            <input
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               placeholder="Search pages..."
               className="w-full sm:w-64 px-3.5 py-2 text-base sm:text-[13px] bg-[#F5F0E8] border border-[#B8975A]/20 rounded-lg text-headingColor placeholder:text-[#5E5F60]/60 focus:outline-none focus:border-[#B8975A]/60"
            />
         </div>

         {/* List */}
         <div className="bg-[#F5F0E8] rounded-2xl border border-[#B8975A]/10 overflow-hidden">
            <div className="hidden md:grid grid-cols-[2fr_1fr_1.5fr_1fr_auto] gap-4 px-5 py-3 border-b border-[#B8975A]/10 text-[10px] tracking-[0.12em] uppercase text-[#5E5F60]">
               <span>Page</span>
               <span>Status</span>
               <span>Layout</span>
               <span>Image</span>
               <span />
            </div>

            {loading && <p className="px-5 py-10 text-center text-[13px] text-[#5E5F60]">Loading...</p>}
            {!loading && visible.length === 0 && <p className="px-5 py-10 text-center text-[13px] text-[#5E5F60]">No pages found</p>}

            {visible.map(({ target, layout }) => {
               const total = layout?.sections?.reduce((s, x) => s + x.count, 0) ?? 0;
               const images: { url: string; title: string }[] = layout
                  ? layout.sections.some((s) => s.image)
                     ? layout.sections.filter((s) => s.image).map((s) => ({ url: s.image as string, title: `${s.kind} · ${s.imagePosition ?? "center"}` }))
                     : layout.image
                       ? [{ url: layout.image, title: "spotlight" }]
                       : []
                  : [];
               return (
                  <div key={`${target.kind}:${target.key}`} className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1.5fr_1fr_auto] gap-2 md:gap-4 items-center px-5 py-4 border-b last:border-b-0 border-[#B8975A]/10">
                     <div className="min-w-0">
                        <p className="text-[13px] font-medium text-headingColor truncate">{target.label}</p>
                        <p className="text-[11px] text-[#5E5F60] mt-0.5">
                           {target.kind === "type" ? "Menu type" : "Category"} · /collection/{target.key}
                        </p>
                     </div>

                     <div>
                        {!layout ? (
                           <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#5E5F60]/10 text-[#5E5F60]">Default</span>
                        ) : layout.isActive ? (
                           <span className="text-[11px] px-2.5 py-1 rounded-full bg-green-600/10 text-green-700">Active</span>
                        ) : (
                           <span className="text-[11px] px-2.5 py-1 rounded-full bg-red-500/10 text-red-600">Inactive</span>
                        )}
                     </div>

                     <p className="text-[12px] text-[#5E5F60]">{layout ? `${layout.sections.map((s) => `${s.kind} ${s.count}`).join(" · ")} (${total})` : "8 · spotlight 4 · 8 (20)"}</p>

                     <div>
                        {images.length ? (
                           <div className="flex items-center -space-x-2">
                              {images.slice(0, 3).map((im, idx) => (
                                 // eslint-disable-next-line @next/next/no-img-element
                                 <img key={idx} src={im.url} alt="" title={im.title} className="w-10 h-12 object-cover rounded-md border-2 border-[#F5F0E8]" />
                              ))}
                              {images.length > 3 && <span className="pl-3 text-[11px] text-[#5E5F60]">+{images.length - 3}</span>}
                           </div>
                        ) : (
                           <span className="text-[11px] text-[#5E5F60]/60">None</span>
                        )}
                     </div>

                     <button onClick={() => setEditing(target)} className="justify-self-start md:justify-self-end px-4 py-1.5 text-[12px] text-[#B8975A] border border-[#B8975A]/30 rounded-lg hover:bg-[#B8975A]/10 transition-colors">
                        {layout ? "Edit" : "Customize"}
                     </button>
                  </div>
               );
            })}
         </div>

         {/* key se remount: modal ki state har page ke liye fresh rahe */}
         {editing && <CollectionLayoutModal key={`${editing.kind}:${editing.key}`} target={editing} existing={editingLayout} onClose={() => setEditing(null)} />}
      </div>
   );
}
