"use client";

import { useMemo, useState } from "react";
import { Menu, MenuDisplayType, MenuPayload } from "../../Types/Menu/menu.type";
import { useGetCategoryHandler } from "../../modals/CategoryModal";
import { useCreateMenuHandler, useUpdateMenuHandler } from "../../modals/MenuModal";
import { Button, FieldInput, Label, Modal, MultiSelect, SaveBar, SelectInput, Toggle } from "../../ui/UI";
import { CategoryNode, flattenCategories } from "../../helper/FlattenCategories";

interface GroupForm {
   key: string;
   label: string;
   categoryIds: string[];
}

interface FormErrors {
   label?: string;
   type?: string;
   slug?: string;
   groups?: string;
   groupLabels: Record<string, string>;
}

const EMPTY_ERRORS: FormErrors = { groupLabels: {} };

const DISPLAY_OPTIONS = [
   { value: "link", label: "Simple link" },
   { value: "mega", label: "Mega menu (groups + categories)" },
];

const newKey = () => Math.random().toString(36).slice(2, 10);
const emptyGroup = (): GroupForm => ({ key: newKey(), label: "", categoryIds: [] });

const slugify = (value: string) =>
   value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

interface MenuFormModalProps {
   editing: Menu | null;
   nextOrder: number;
   onClose: () => void;
   onSaved: () => void;
}

// The parent mounts this with a `key`, so state is initialized from props
export default function MenuFormModal({ editing, nextOrder, onClose, onSaved }: MenuFormModalProps) {
   const { data: categoryData, isLoading: categoriesLoading } = useGetCategoryHandler();
   const { handleCreateMenu, isLoading: creating } = useCreateMenuHandler();
   const { handleUpdateMenu, isLoading: updating } = useUpdateMenuHandler();
   const saving = creating || updating;

   const [label, setLabel] = useState(editing?.label ?? "");
   const [type, setType] = useState(editing?.type ?? "");
   const [slug, setSlug] = useState(editing?.slug ?? "");
   const [displayType, setDisplayType] = useState<MenuDisplayType>(editing?.displayType ?? "link");
   const [isActive, setIsActive] = useState(editing?.isActive ?? true);
   const [groups, setGroups] = useState<GroupForm[]>(() =>
      (editing?.children ?? []).map((g) => ({
         key: newKey(),
         label: g.label,
         categoryIds: (g.children ?? []).filter(Boolean).map((c) => c._id),
      })),
   );

   // For a new menu, slug/type auto-fill from the label until the user edits them
   const [slugTouched, setSlugTouched] = useState(Boolean(editing));
   const [typeTouched, setTypeTouched] = useState(Boolean(editing));

   const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);

   const categoryOptions = useMemo(() => {
      const flat = flattenCategories((categoryData?.categories ?? []) as CategoryNode[]);

      // Same naam wali categories (jaise 2 "test") alag pehchaani jayein, isliye duplicate par slug laga do
      const nameCount = new Map<string, number>();
      flat.forEach((o) => nameCount.set(o.label, (nameCount.get(o.label) ?? 0) + 1));

      const slugById = new Map<string, string>();
      const walk = (nodes: CategoryNode[] = []) =>
         nodes.forEach((n) => {
            slugById.set(n._id, n.slug ?? "");
            walk(n.children ?? []);
         });
      walk((categoryData?.categories ?? []) as CategoryNode[]);

      return flat.map((o) => ((nameCount.get(o.label) ?? 0) > 1 ? { ...o, label: `${o.label} (${slugById.get(o.value)})` } : o));
   }, [categoryData]);
   console.log(categoryOptions);
   const clearError = (field: "label" | "type" | "slug") => setErrors((prev) => ({ ...prev, [field]: undefined }));

   const handleLabelChange = (value: string) => {
      setLabel(value);
      clearError("label");
      if (!editing) {
         if (!slugTouched) setSlug(slugify(value));
         if (!typeTouched) setType(slugify(value));
      }
   };

   const handleTypeChange = (value: string) => {
      setTypeTouched(true);
      setType(value.toLowerCase());
      clearError("type");
   };

   const handleSlugChange = (value: string) => {
      setSlugTouched(true);
      setSlug(value);
      clearError("slug");
   };

   const handleDisplayTypeChange = (value: string) => {
      const next = value as MenuDisplayType;
      setDisplayType(next);
      if (next === "mega" && groups.length === 0) setGroups([emptyGroup()]);
   };

   const updateGroup = (key: string, patch: Partial<GroupForm>) => {
      setGroups((prev) => prev.map((g) => (g.key === key ? { ...g, ...patch } : g)));
      setErrors((prev) => ({ ...prev, groups: undefined, groupLabels: { ...prev.groupLabels, [key]: "" } }));
   };

   const removeGroup = (key: string) => setGroups((prev) => prev.filter((g) => g.key !== key));

   const addGroup = () => {
      setGroups((prev) => [...prev, emptyGroup()]);
      setErrors((prev) => ({ ...prev, groups: undefined }));
   };

   const validate = (): boolean => {
      const next: FormErrors = { groupLabels: {} };

      if (!label.trim()) next.label = "Label is required";
      if (!type.trim()) next.type = "Type is required";
      if (!slugify(slug)) next.slug = "Slug is required";

      if (displayType === "mega") {
         if (groups.length === 0) next.groups = "A mega menu needs at least 1 group";
         groups.forEach((g) => {
            if (!g.label.trim()) next.groupLabels[g.key] = "Group label is required";
         });
      }

      setErrors(next);
      return !next.label && !next.type && !next.slug && !next.groups && Object.keys(next.groupLabels).length === 0;
   };

   const handleSave = async () => {
      if (!validate()) return;

      const payload: MenuPayload = {
         label: label.trim(),
         type: type.trim().toLowerCase(),
         displayType,
         slug: slugify(slug),
         children: displayType === "mega" ? groups.map((g) => ({ label: g.label.trim(), children: g.categoryIds })) : [],
         order: editing ? editing.order : nextOrder,
         isActive,
      };

      const res = editing ? await handleUpdateMenu({ id: editing._id, form: payload }) : await handleCreateMenu({ form: payload });

      if (res.success) onSaved();
   };

   return (
      <Modal open onClose={saving ? () => {} : onClose} title={editing ? "Edit Menu" : "Add Menu"} description="Storefront navbar item">
         <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div>
                  <Label>Label</Label>
                  <FieldInput value={label} onChange={handleLabelChange} placeholder="e.g. Shop" error={errors.label} maxLength={40} />
               </div>
               <div>
                  <Label>Display as</Label>
                  <SelectInput value={displayType} onChange={handleDisplayTypeChange} options={DISPLAY_OPTIONS} />
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div>
                  <Label>Type</Label>
                  <FieldInput value={type} onChange={handleTypeChange} placeholder="e.g. shop" error={errors.type} maxLength={40} />
                  <p className="text-[11px] text-[#5E5F60] mt-1">Used in the URL on click; products of this type will be shown.</p>
               </div>
               <div>
                  <Label>Slug</Label>
                  <FieldInput value={slug} onChange={handleSlugChange} placeholder="e.g. shop" error={errors.slug} maxLength={60} />
               </div>
            </div>

            <div className="flex items-center justify-between gap-3 py-3 border-y border-[#B8975A]/10">
               <div className="min-w-0">
                  <p className="text-[13px] font-medium text-headingColor">Active</p>
                  <p className="text-[11px] text-[#5E5F60] mt-0.5">When off, this item is hidden from the storefront navbar</p>
               </div>
               <Toggle active={isActive} onChange={() => setIsActive((v) => !v)} />
            </div>

            {displayType === "mega" && (
               <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                     <div className="min-w-0">
                        <p className="text-[13px] font-medium text-headingColor">Mega menu groups</p>
                        <p className="text-[11px] text-[#5E5F60] mt-0.5">Each group becomes a column in the navbar (e.g. Categories, Featured, Gifting)</p>
                     </div>
                     <Button variant="secondary" onClick={addGroup}>
                        + Add Group
                     </Button>
                  </div>

                  {errors.groups && <p className="text-[11px] text-red-500">{errors.groups}</p>}

                  {groups.map((group, index) => (
                     <div key={group.key} className="rounded-xl border border-[#B8975A]/15 p-3.5 sm:p-4 space-y-3">
                        <div className="flex items-start gap-3">
                           <div className="flex-1 min-w-0">
                              <Label>{`Group ${index + 1} label`}</Label>
                              <FieldInput value={group.label} onChange={(v) => updateGroup(group.key, { label: v })} placeholder="e.g. Categories" error={errors.groupLabels[group.key] || undefined} maxLength={40} />
                           </div>
                           <button type="button" onClick={() => removeGroup(group.key)} className="mt-6 text-[11px] text-red-500 hover:text-red-600 transition-colors shrink-0">
                              Remove
                           </button>
                        </div>
                        <div>
                           <Label>Categories</Label>
                           <MultiSelect options={categoryOptions} selected={group.categoryIds} onChange={(ids) => updateGroup(group.key, { categoryIds: ids })} placeholder="Search categories..." emptyText={categoriesLoading ? "Loading categories..." : "No categories found"} />
                        </div>
                     </div>
                  ))}
               </div>
            )}

            <SaveBar onSave={handleSave} saving={saving} saved={false} saveLabel={editing ? "Save Changes" : "Create Menu"} onCancel={onClose} />
         </div>
      </Modal>
   );
}
