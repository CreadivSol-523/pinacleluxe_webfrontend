"use client";

import { useRef, useState } from "react";
import { Label, Modal, SaveBar, SelectInput, Toggle } from "@/ui/UI";
import { uploadImage, deleteImage } from "@/lib/uploadImages";
import { CollectionLayout, IMAGE_POSITIONS, ImagePosition, LayoutSection, SectionKind } from "@/Types/CollectionLayout/CollectionLayout";
import { useDeleteCollectionLayoutHandler, useSaveCollectionLayoutHandler } from "../../modals/CollectionLayoutModal";
import { LayoutTarget } from "../../ui/Admin/CollectionLayout/CollectionLayout";

const DEFAULT_SECTIONS: LayoutSection[] = [
   { kind: "grid", count: 8 },
   { kind: "spotlight", count: 4 },
   { kind: "grid", count: 8 },
];

const KIND_OPTIONS = [
   { value: "grid", label: "Grid (4 columns)" },
   { value: "spotlight", label: "Spotlight" },
];

const POSITION_LABELS: Record<ImagePosition, string> = { left: "Left", center: "Center", right: "Right" };

// Editor ke andar har section ko ek local uid milti hai (reorder/upload ke waqt safe rehne ke liye); save par hata di jati hai
type EditorSection = LayoutSection & { uid: string };

let uidCounter = 0;
const nextUid = () => `s${++uidCounter}`;
const withUid = (s: LayoutSection): EditorSection => ({ ...s, uid: nextUid() });

// Purane layouts: top-level image ko pehle spotlight section par shift kar do
const buildInitial = (existing: CollectionLayout | null) => {
   const base = existing?.sections?.length ? existing.sections : DEFAULT_SECTIONS;
   const sections = base.map(withUid);
   let migrated = false;

   if (existing?.image && !sections.some((s) => s.image)) {
      const spot = sections.find((s) => s.kind === "spotlight");
      if (spot) {
         spot.image = existing.image;
         spot.imagePosition = "center";
         migrated = true;
      }
   }
   return { sections, migrated };
};

export default function CollectionLayoutModal({ target, existing, onClose }: { target: LayoutTarget; existing: CollectionLayout | null; onClose: () => void }) {
   const { handleSaveCollectionLayout, isLoading: saving } = useSaveCollectionLayoutHandler();
   const { handleDeleteCollectionLayout, isLoading: resetting } = useDeleteCollectionLayoutHandler();

   const [init] = useState(() => buildInitial(existing));
   const [sections, setSections] = useState<EditorSection[]>(init.sections);
   const [isActive, setIsActive] = useState(existing?.isActive ?? true);

   const [uploadingUid, setUploadingUid] = useState<string | null>(null);
   const [progress, setProgress] = useState(0);
   const [uploadError, setUploadError] = useState<{ uid: string; message: string } | null>(null);
   const [error, setError] = useState("");

   const fileRef = useRef<HTMLInputElement>(null);
   const uploadFor = useRef<string | null>(null); // kis section ke liye file select ho rahi hai
   // Is session me upload hui lekin abhi save nahi hui images: url -> publicId (cancel par Cloudinary se hatani hain)
   const pending = useRef<Map<string, string>>(new Map());

   const uploading = uploadingUid !== null;
   const busy = saving || resetting || uploading;
   const total = sections.reduce((s, x) => s + (Number(x.count) || 0), 0);

   const discardPending = (url?: string) => {
      if (!url) return;
      const id = pending.current.get(url);
      if (id) {
         deleteImage(id);
         pending.current.delete(url);
      }
   };

   const discardAllPending = () => {
      pending.current.forEach((id) => deleteImage(id));
      pending.current.clear();
   };

   const updateSection = (uid: string, patch: Partial<LayoutSection>) => {
      setSections((prev) => prev.map((s) => (s.uid === uid ? { ...s, ...patch } : s)));
      setError("");
   };

   const removeSection = (uid: string) => {
      discardPending(sections.find((s) => s.uid === uid)?.image);
      setSections((prev) => prev.filter((s) => s.uid !== uid));
   };

   const addSection = () => setSections((prev) => [...prev, { uid: nextUid(), kind: "grid", count: 4 }]);

   const move = (i: number, dir: -1 | 1) =>
      setSections((prev) => {
         const j = i + dir;
         if (j < 0 || j >= prev.length) return prev;
         const next = [...prev];
         [next[i], next[j]] = [next[j], next[i]];
         return next;
      });

   const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      const uid = uploadFor.current;
      uploadFor.current = null;
      if (!file || !uid) return;

      const oldUrl = sections.find((s) => s.uid === uid)?.image;

      setUploadingUid(uid);
      setProgress(0);
      setUploadError(null);
      try {
         const r = await uploadImage(file, { onProgress: (p: number) => setProgress(p) });
         pending.current.set(r.url, r.publicId);
         discardPending(oldUrl); // pehli unsaved upload replace ho gayi
         setSections((prev) => prev.map((s) => (s.uid === uid ? { ...s, image: r.url, imagePosition: s.imagePosition ?? "center" } : s)));
         setError("");
      } catch (err: any) {
         setUploadError({ uid, message: err?.message || "Upload failed" });
      } finally {
         setUploadingUid(null);
      }
   };

   const removeImage = (uid: string) => {
      discardPending(sections.find((s) => s.uid === uid)?.image);
      // saved image ho to save par backend usay delete kar dega
      setSections((prev) => prev.map((s) => (s.uid === uid ? { ...s, image: undefined, imagePosition: undefined } : s)));
   };

   const handleClose = () => {
      if (busy) return;
      discardAllPending();
      onClose();
   };

   const handleSave = async () => {
      if (total === 0) return setError("Add at least 1 product to the layout.");

      const payloadSections: LayoutSection[] = sections.map((s) => ({
         kind: s.kind,
         count: Number(s.count) || 0,
         ...(s.image ? { image: s.image, imagePosition: s.imagePosition ?? "center" } : {}),
      }));

      const res = await handleSaveCollectionLayout({
         kind: target.kind,
         key: target.key,
         form: {
            label: target.label,
            sections: payloadSections,
            isActive,
            ...(init.migrated ? { image: "" } : {}), // purani top-level image ab section me hai
         },
      });

      if (res.success) {
         pending.current.clear(); // ab saved hain, cleanup nahi
         onClose();
      }
   };

   const handleReset = async () => {
      if (!existing) return;
      if (!window.confirm("Reset this page to the default layout? All saved images will be deleted.")) return;
      const res = await handleDeleteCollectionLayout({ kind: target.kind, key: target.key });
      if (res.success) {
         discardAllPending();
         onClose();
      }
   };

   return (
      <Modal open onClose={handleClose} title={`Layout: ${target.label}`} description={`/collection/${target.key}`}>
         <div className="space-y-6">
            {/* Active */}
            <div className="flex items-center justify-between gap-3 py-3 border-y border-[#B8975A]/10">
               <div className="min-w-0">
                  <p className="text-[13px] font-medium text-headingColor">Use this layout</p>
                  <p className="text-[11px] text-[#5E5F60] mt-0.5">When off, this page falls back to the default layout</p>
               </div>
               <Toggle active={isActive} onChange={() => setIsActive((v) => !v)} />
            </div>

            {/* Sections */}
            <div className="space-y-3">
               <div className="flex items-center justify-between gap-3">
                  <div>
                     <p className="text-[13px] font-medium text-headingColor">Sections</p>
                     <p className="text-[11px] text-[#5E5F60] mt-0.5">Products fill the sections from top to bottom. Each section can have its own image (optional).</p>
                  </div>
                  <button type="button" onClick={addSection} disabled={busy} className="px-3 py-1.5 text-[12px] text-[#B8975A] border border-[#B8975A]/30 rounded-lg hover:bg-[#B8975A]/10 transition-colors disabled:opacity-50">
                     + Add Section
                  </button>
               </div>

               {sections.map((s, i) => {
                  const isUploadingThis = uploadingUid === s.uid;
                  return (
                     <div key={s.uid} className="rounded-xl border border-[#B8975A]/15 p-3 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                           <div className="flex-1 min-w-0">
                              <Label>{`Section ${i + 1}`}</Label>
                              <SelectInput value={s.kind} onChange={(v) => updateSection(s.uid, { kind: v as SectionKind })} options={KIND_OPTIONS} />
                           </div>
                           <div className="sm:w-28">
                              <Label>Products</Label>
                              <input
                                 type="number"
                                 min={0}
                                 max={40}
                                 value={s.count}
                                 onChange={(e) => updateSection(s.uid, { count: Math.min(40, Math.max(0, Number(e.target.value) || 0)) })}
                                 className="w-full px-3.5 py-2.5 text-base sm:text-[13px] bg-[#F5F0E8] border border-[#B8975A]/20 rounded-lg text-headingColor focus:outline-none focus:border-[#B8975A]/60"
                              />
                           </div>
                           <div className="flex items-center gap-1 sm:pb-1">
                              <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || busy} title="Move up" className="w-8 h-8 text-[#5E5F60] hover:text-headingColor disabled:opacity-30">
                                 ↑
                              </button>
                              <button type="button" onClick={() => move(i, 1)} disabled={i === sections.length - 1 || busy} title="Move down" className="w-8 h-8 text-[#5E5F60] hover:text-headingColor disabled:opacity-30">
                                 ↓
                              </button>
                              <button type="button" onClick={() => removeSection(s.uid)} disabled={busy} className="px-2 text-[11px] text-red-500 hover:text-red-600 disabled:opacity-50">
                                 Remove
                              </button>
                           </div>
                        </div>

                        {/* Section image (optional) + position */}
                        <div className="flex items-start gap-3 pt-3 border-t border-[#B8975A]/10">
                           <div className="relative w-14 h-[72px] rounded-lg overflow-hidden border border-[#B8975A]/15 bg-[#F5F0E8] shrink-0 flex items-center justify-center">
                              {s.image ? (
                                 // eslint-disable-next-line @next/next/no-img-element
                                 <img src={s.image} alt="" className={`w-full h-full object-cover ${isUploadingThis ? "opacity-50" : ""}`} />
                              ) : (
                                 <span className="text-[10px] text-[#5E5F60]/60 text-center px-1">No image</span>
                              )}
                              {isUploadingThis && (
                                 <div className="absolute bottom-0 inset-x-0 h-1 bg-[#B8975A]/20">
                                    <div className="h-full bg-[#B8975A] transition-all" style={{ width: `${progress}%` }} />
                                 </div>
                              )}
                           </div>

                           <div className="flex flex-col gap-2 min-w-0">
                              <div className="flex items-center gap-3 flex-wrap">
                                 <button
                                    type="button"
                                    onClick={() => {
                                       uploadFor.current = s.uid;
                                       fileRef.current?.click();
                                    }}
                                    disabled={busy}
                                    className="px-3 py-1.5 text-[12px] text-[#5E5F60] border border-[#B8975A]/20 bg-[#F5F0E8] rounded-lg hover:border-[#B8975A]/50 transition-colors disabled:opacity-50"
                                 >
                                    {isUploadingThis ? `Uploading ${progress}%` : s.image ? "Replace image" : "Add image (optional)"}
                                 </button>
                                 {s.image && !isUploadingThis && (
                                    <button type="button" onClick={() => removeImage(s.uid)} disabled={busy} className="text-[11px] text-red-500 hover:text-red-600 disabled:opacity-50">
                                       Remove image
                                    </button>
                                 )}
                              </div>

                              {s.image && (
                                 <div>
                                    <p className="text-[11px] text-[#5E5F60] mb-1">Image position</p>
                                    <div className="flex gap-2">
                                       {IMAGE_POSITIONS.map((p) => (
                                          <button
                                             key={p}
                                             type="button"
                                             onClick={() => updateSection(s.uid, { imagePosition: p })}
                                             className={`px-3 py-1 text-[12px] rounded-full border transition-colors ${(s.imagePosition ?? "center") === p ? "bg-primaryBG text-[#B8975A] border-primaryBG" : "border-[#B8975A]/20 text-[#5E5F60] hover:text-headingColor"}`}
                                          >
                                             {POSITION_LABELS[p]}
                                          </button>
                                       ))}
                                    </div>
                                 </div>
                              )}

                              {uploadError?.uid === s.uid && <p className="text-[11px] text-red-500">{uploadError.message}</p>}
                           </div>
                        </div>
                     </div>
                  );
               })}

               <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

               <p className={`text-[11px] ${total === 20 ? "text-[#5E5F60]" : "text-[#B8975A]"}`}>
                  Total: {total} products per page{total !== 20 ? " (the collection page loads 20 per page by default; it should follow this total)" : ""}
               </p>
            </div>

            {error && <p className="text-[11px] text-red-500">{error}</p>}

            {existing && (
               <button type="button" onClick={handleReset} disabled={busy} className="text-[12px] text-red-500 hover:text-red-600 disabled:opacity-50">
                  Reset to default layout
               </button>
            )}

            <SaveBar onSave={handleSave} saving={saving || uploading} saved={false} saveLabel="Save Layout" onCancel={handleClose} />
         </div>
      </Modal>
   );
}
