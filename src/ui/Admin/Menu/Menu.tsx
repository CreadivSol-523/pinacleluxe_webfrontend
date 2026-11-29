"use client";

import { useMemo, useState } from "react";
import { useDeleteMenuHandler, useGetMenuHandler, useReorderMenuHandler, useUpdateMenuHandler } from "@/modals/MenuModal";
import { Button, ConfirmDialog, EmptyState, IconButton, InlineAlert, SectionCard, TagBadge, Toggle } from "@/ui/UI";
import { Menu } from "../../../Types/Menu/menu.type";
import MenuFormModal from "../../../components/Modal/MenuFormModal";

export default function AdminMenuPage() {
   const { data, isLoading, isError, refetch } = useGetMenuHandler();
   const { handleUpdateMenu } = useUpdateMenuHandler();
   const { handleDeleteMenu, isLoading: deleting } = useDeleteMenuHandler();
   const { handleReorderMenu, isLoading: reordering } = useReorderMenuHandler();

   const menus = useMemo<Menu[]>(() => data?.data ?? [], [data]);

   const [modalOpen, setModalOpen] = useState(false);
   const [formKey, setFormKey] = useState(0);
   const [editing, setEditing] = useState<Menu | null>(null);

   const [deleteTarget, setDeleteTarget] = useState<Menu | null>(null);
   const [togglingId, setTogglingId] = useState<string | null>(null);

   const nextOrder = menus.length === 0 ? 0 : Math.max(...menus.map((m) => m.order)) + 1;

   const openCreate = () => {
      setEditing(null);
      setFormKey((k) => k + 1);
      setModalOpen(true);
   };

   const openEdit = (menu: Menu) => {
      setEditing(menu);
      setFormKey((k) => k + 1);
      setModalOpen(true);
   };

   const handleToggle = async (menu: Menu) => {
      setTogglingId(menu._id);
      await handleUpdateMenu({ id: menu._id, form: { isActive: !menu.isActive }, partialFields: true });
      setTogglingId(null);
   };

   const handleMove = async (index: number, dir: -1 | 1) => {
      const target = index + dir;
      if (target < 0 || target >= menus.length) return;

      const next = [...menus];
      [next[index], next[target]] = [next[target], next[index]];

      await handleReorderMenu({ items: next.map((m, i) => ({ id: m._id, order: i })) });
   };

   const handleDelete = async () => {
      if (!deleteTarget) return;
      await handleDeleteMenu({ id: deleteTarget._id });
      setDeleteTarget(null);
   };

   return (
      <div className="space-y-4 sm:space-y-6">
         <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12px] text-[#5E5F60] min-w-0">Manage the storefront navbar items here. Items higher in the list appear first in the navbar.</p>
            <Button onClick={openCreate}>+ Add Menu</Button>
         </div>

         {isError && (
            <InlineAlert>
               <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>Failed to load menus. Please try again.</span>
                  <button type="button" onClick={() => refetch()} className="underline underline-offset-2 hover:no-underline">
                     Retry
                  </button>
               </div>
            </InlineAlert>
         )}

         <SectionCard title="Navigation Menu" description={`${menus.length} item${menus.length === 1 ? "" : "s"} in navbar`}>
            {isLoading && menus.length === 0 ? (
               <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                     <div key={i} className="h-14 rounded-lg bg-[#B8975A]/10 animate-pulse" />
                  ))}
               </div>
            ) : menus.length === 0 ? (
               <EmptyState title="No menu items yet" description="Add the first navbar item, such as Shop or New Arrivals." action={<Button onClick={openCreate}>+ Add Menu</Button>} />
            ) : (
               <div>
                  {menus.map((menu, index) => {
                     const isMega = menu.displayType === "mega";
                     const categoryCount = menu.children.reduce((sum, g) => sum + (g.children ?? []).filter(Boolean).length, 0);

                     return (
                        <div key={menu._id} className="flex flex-wrap items-center gap-x-3 gap-y-3 py-3.5 border-b border-[#B8975A]/8 last:border-0">
                           {/* Reorder */}
                           <div className="flex flex-col gap-1 shrink-0">
                              <IconButton title="Move up" onClick={() => handleMove(index, -1)} disabled={index === 0 || reordering}>
                                 <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                    <path d="M3 7.5L6 4.5l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                 </svg>
                              </IconButton>
                              <IconButton title="Move down" onClick={() => handleMove(index, 1)} disabled={index === menus.length - 1 || reordering}>
                                 <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                    <path d="M3 4.5L6 7.5l3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                 </svg>
                              </IconButton>
                           </div>

                           {/* Info */}
                           <div className="min-w-0 flex-1 basis-48">
                              <div className="flex flex-wrap items-center gap-2">
                                 <p className="text-[13px] font-medium text-headingColor wrap-break-word">{menu.label}</p>
                                 <TagBadge tone={isMega ? "gold" : "gray"}>{isMega ? "Mega" : "Link"}</TagBadge>
                                 <TagBadge tone={menu.isActive ? "green" : "gray"}>{menu.isActive ? "Active" : "Hidden"}</TagBadge>
                              </div>
                              <p className="text-[11px] text-[#5E5F60] mt-1 wrap-break-word">
                                 type: {menu.type} · slug: {menu.slug}
                                 {isMega && ` · ${menu.children.length} group${menu.children.length === 1 ? "" : "s"} · ${categoryCount} categor${categoryCount === 1 ? "y" : "ies"}`}
                              </p>
                           </div>

                           {/* Actions */}
                           <div className="flex items-center gap-3 ml-auto">
                              <div className={togglingId === menu._id ? "opacity-60 pointer-events-none" : ""}>
                                 <Toggle active={menu.isActive} onChange={() => handleToggle(menu)} />
                              </div>
                              <IconButton title="Edit" onClick={() => openEdit(menu)}>
                                 <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M2 14h3l8-8-3-3-8 8v3Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                                    <path d="M9 4l3 3" stroke="currentColor" strokeWidth="1.2" />
                                 </svg>
                              </IconButton>
                              <IconButton title="Delete" tone="danger" onClick={() => setDeleteTarget(menu)}>
                                 <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9a1 1 0 001 .9h4.6a1 1 0 001-.9L12 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                 </svg>
                              </IconButton>
                           </div>
                        </div>
                     );
                  })}
               </div>
            )}
         </SectionCard>

         {modalOpen && <MenuFormModal key={formKey} editing={editing} nextOrder={nextOrder} onClose={() => setModalOpen(false)} onSaved={() => setModalOpen(false)} />}

         <ConfirmDialog open={Boolean(deleteTarget)} title="Delete menu item?" message={`"${deleteTarget?.label ?? ""}" will be removed from the navbar. This action cannot be undone.`} loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      </div>
   );
}
