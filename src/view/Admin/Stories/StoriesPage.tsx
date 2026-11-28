"use client";

import AdminLayout from "@/layout/AdminLayout";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, Monitor, Smartphone } from "lucide-react";
import { SaveBar } from "@/ui/UI";
import { StoriesConfig, StoriesData } from "@/Types/WebSection/WebSection";

interface StoryData {
   bannerImageWeb: File | null;
   bannerImageMobile: File | null;
   sectionImageWeb: File | null;
   sectionImageMobile: File | null;
   title: string;
   subtitle: string;
}

interface PreviewURLs {
   bannerImageWeb: string | null;
   bannerImageMobile: string | null;
   sectionImageWeb: string | null;
   sectionImageMobile: string | null;
}

// Preview ke virtual screen widths
const DESKTOP_PREVIEW_WIDTH = 1280;
const MOBILE_PREVIEW_WIDTH = 390;

// ── Image upload slot (label + hint + box) ───────────────────────────────────
// NOTE: component ko page ke bahar rakha hai — andar define karne se har render pe remount hota tha
interface ImageSlotProps {
   label: string;
   hint: string;
   field: keyof PreviewURLs;
   preview: string | null;
   aspectClass: string;
   wrapperClass?: string;
   onChange: (field: keyof PreviewURLs, e: React.ChangeEvent<HTMLInputElement>) => void;
   onRemove: (field: keyof PreviewURLs) => void;
}

const ImageSlot = ({ label, hint, field, preview, aspectClass, wrapperClass = "", onChange, onRemove }: ImageSlotProps) => (
   <div className={`min-w-0 ${wrapperClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 mb-2">
         <span className="text-xs font-semibold tracking-wide text-[#141414]/70">{label}</span>
         <span className="text-[11px] sm:text-xs text-[#141414]/40">{hint}</span>
      </div>

      <div className={`relative w-full ${aspectClass} rounded-lg overflow-hidden border border-dashed border-[#C9A659]/40 bg-white/40`}>
         {preview ? (
            <>
               <Image src={preview} alt={field} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
               <button type="button" aria-label="Remove image" onClick={() => onRemove(field)} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 sm:p-1.5 hover:bg-red-600 transition-colors z-10">
                  <X size={14} />
               </button>
            </>
         ) : (
            <label className="w-full h-full flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#C9A659]/5 transition-colors">
               <Upload size={20} className="text-[#B8975A]" />
               <span className="text-xs text-[#141414]/50">Click to upload</span>
               <input type="file" accept="image/*" className="hidden" onChange={(e) => onChange(field, e)} />
            </label>
         )}
      </div>
   </div>
);

// ── Preview viewport ─────────────────────────────────────────────────────────
// Content ko fixed virtual width (desktop 1280 / mobile 390) pe render karta hai
// aur container ke hisaab se scale-down karta hai, taake preview har device pe sahi dikhe.
const PreviewViewport = ({ width, children }: { width: number; children: React.ReactNode }) => {
   const wrapRef = useRef<HTMLDivElement>(null);
   const innerRef = useRef<HTMLDivElement>(null);
   const [scale, setScale] = useState(1);
   const [innerHeight, setInnerHeight] = useState(0);

   useEffect(() => {
      const wrap = wrapRef.current;
      const inner = innerRef.current;
      if (!wrap || !inner) return;

      const update = () => {
         setScale(Math.min(1, wrap.clientWidth / width));
         setInnerHeight(inner.offsetHeight);
      };

      update();
      const observer = new ResizeObserver(update);
      observer.observe(wrap);
      observer.observe(inner);
      return () => observer.disconnect();
   }, [width]);

   return (
      <div ref={wrapRef} className="w-full overflow-hidden" style={{ height: innerHeight * scale || undefined }}>
         <div ref={innerRef} className="mx-auto bg-staticSecondaryBG" style={{ width, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            {children}
         </div>
      </div>
   );
};

const StoriesPage = ({ handleCreateWebSection, handleUpdateStories, StoriesData }: { handleCreateWebSection: (value: StoriesData) => void; handleUpdateStories: (value: StoriesData) => void; StoriesData: StoriesConfig }) => {
   const [enabled, setEnabled] = useState(true);
   const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
   const [saving, setSaving] = useState(false);
   const [saved, setSaved] = useState(false);
   const [formData, setFormData] = useState<StoryData>({
      bannerImageWeb: null,
      bannerImageMobile: null,
      sectionImageWeb: null,
      sectionImageMobile: null,
      title: (StoriesData as any)?.title ?? "",
      subtitle: (StoriesData as any)?.subtitle ?? "",
   });

   const [previews, setPreviews] = useState<PreviewURLs>({
      bannerImageWeb: (StoriesData as any)?.bannerImageWeb ?? null,
      bannerImageMobile: (StoriesData as any)?.bannerImageMobile ?? null,
      sectionImageWeb: (StoriesData as any)?.sectionImageWeb ?? null,
      sectionImageMobile: (StoriesData as any)?.sectionImageMobile ?? null,
   });

   // Phone pe by default mobile preview khulega
   useEffect(() => {
      if (window.innerWidth < 768) setPreviewDevice("mobile");
   }, []);

   const handleImageChange = (field: keyof PreviewURLs, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (previews[field]) URL.revokeObjectURL(previews[field] as string);

      setFormData((prev) => ({ ...prev, [field]: file }));
      setPreviews((prev) => ({ ...prev, [field]: URL.createObjectURL(file) }));
   };

   const removeImage = (field: keyof PreviewURLs) => {
      if (previews[field]) URL.revokeObjectURL(previews[field] as string);
      setFormData((prev) => ({ ...prev, [field]: null }));
      setPreviews((prev) => ({ ...prev, [field]: null }));
   };

   const handleInputChange = (field: "title" | "subtitle", value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
   };

   const isStoriesNew = !(StoriesData as unknown as { _id: string })?._id;

   const handleSubmit = async () => {
      setSaving(true);
      setSaved(false);
      try {
         const payload = {
            enabled: enabled,
            bannerImageWeb: formData.bannerImageWeb || (previews.bannerImageWeb ?? ""),
            bannerImageMobile: formData.bannerImageMobile || (previews.bannerImageMobile ?? ""),
            sectionImageWeb: formData.sectionImageWeb || (previews.sectionImageWeb ?? ""),
            sectionImageMobile: formData.sectionImageMobile || (previews.sectionImageMobile ?? ""),
            title: formData.title,
            subtitle: formData.subtitle,
         };

         if (isStoriesNew) {
            await handleCreateWebSection(payload);
         } else {
            await handleUpdateStories(payload);
         }
         setSaved(true);
      } catch (error) {
         console.error(error);
         alert("Something went wrong");
      } finally {
         setSaving(false);
      }
   };

   useEffect(() => {
      setPreviews({
         bannerImageWeb: (StoriesData as any)?.bannerImageWeb ?? null,
         bannerImageMobile: (StoriesData as any)?.bannerImageMobile ?? null,
         sectionImageWeb: (StoriesData as any)?.sectionImageWeb ?? null,
         sectionImageMobile: (StoriesData as any)?.sectionImageMobile ?? null,
      });
      setFormData({
         bannerImageWeb: null,
         bannerImageMobile: null,
         sectionImageWeb: null,
         sectionImageMobile: null,
         title: (StoriesData as any)?.title ?? "",
         subtitle: (StoriesData as any)?.subtitle ?? "",
      });
      setEnabled((StoriesData as any)?.enabled);
   }, [StoriesData]);

   // ── Preview derived values ──
   const isMobilePreview = previewDevice === "mobile";
   const bannerSrc = isMobilePreview ? previews.bannerImageMobile || previews.bannerImageWeb : previews.bannerImageWeb || previews.bannerImageMobile;
   const sectionSrc = isMobilePreview ? previews.sectionImageMobile : previews.sectionImageWeb;
   const bannerAspect = isMobilePreview ? "aspect-5/6" : "aspect-12/5";

   return (
      <AdminLayout>
         <div className="p-3 sm:p-5 lg:p-6 space-y-4 sm:space-y-6 bg-staticSecondaryBG min-h-screen">
            <div>
               <h1 className="text-2xl sm:text-3xl font-semibold text-[#141414]">Our Stories</h1>
               <p className="text-xs sm:text-sm text-[#141414]/50">Admin / Content / Our Stories</p>
            </div>

            {/* Banner Section */}
            <div className="bg-white rounded-xl border border-[#C9A659]/20 overflow-hidden">
               <div className="p-4 sm:p-6 border-l-2 border-l-[#C9A659]">
                  <h2 className="text-base sm:text-lg font-medium text-[#141414]">Banner Section</h2>
                  <p className="text-xs sm:text-sm text-[#141414]/50">Full-width banner image shown at the top of Our Stories page</p>
               </div>

               <div className="mx-4 sm:mx-6 mb-4 sm:mb-6 rounded-lg bg-staticSecondaryBG px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                     <p className="text-sm sm:text-base text-[#141414] font-medium">Enable Banner Section</p>
                     <p className="text-xs sm:text-sm text-[#141414]/50">Show or hide the banner image on Our Stories page</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                     <span className="text-sm text-[#141414]/60">{enabled ? "Visible" : "Hidden"}</span>
                     <button type="button" role="switch" aria-checked={!!enabled} aria-label="Enable banner section" onClick={() => setEnabled((p) => !p)} className={`w-10 h-5.5 rounded-full relative shrink-0 transition-colors ${enabled ? "bg-[#C9A659]" : "bg-[#141414]/20"}`}>
                        <span className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${enabled ? "translate-x-4.5" : "translate-x-0"}`} />
                     </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] items-start gap-5 px-4 sm:px-6 pb-4 sm:pb-6">
                  <ImageSlot label="DESKTOP IMAGE" hint="Recommended: 1920×800px" field="bannerImageWeb" preview={previews.bannerImageWeb} aspectClass="aspect-12/5" onChange={handleImageChange} onRemove={removeImage} />
                  <ImageSlot label="MOBILE IMAGE" hint="Recommended: 750×900px" field="bannerImageMobile" preview={previews.bannerImageMobile} aspectClass="aspect-5/6" wrapperClass="w-full max-w-sm mx-auto lg:max-w-none" onChange={handleImageChange} onRemove={removeImage} />
               </div>
            </div>

            {/* Story Section */}
            <div className="bg-white rounded-xl border border-[#C9A659]/20 overflow-hidden">
               <div className="p-4 sm:p-6 border-l-2 border-l-[#C9A659]">
                  <h2 className="text-base sm:text-lg font-medium text-[#141414]">Story Section</h2>
                  <p className="text-xs sm:text-sm text-[#141414]/50">Image with title and subtitle shown below the banner</p>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] items-start gap-5 px-4 sm:px-6 pb-4 sm:pb-6">
                  <ImageSlot label="DESKTOP IMAGE" hint="Recommended: 1600×1000px" field="sectionImageWeb" preview={previews.sectionImageWeb} aspectClass="aspect-8/5" onChange={handleImageChange} onRemove={removeImage} />
                  <ImageSlot label="MOBILE IMAGE" hint="Recommended: 750×900px" field="sectionImageMobile" preview={previews.sectionImageMobile} aspectClass="aspect-5/6" wrapperClass="w-full max-w-sm mx-auto lg:max-w-none" onChange={handleImageChange} onRemove={removeImage} />
               </div>

               <div className="px-4 sm:px-6 pb-4 sm:pb-6 space-y-4">
                  <div>
                     <label className="text-sm mb-1.5 block text-[#141414]/70">Title</label>
                     <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleInputChange("title", e.target.value)}
                        placeholder="Enter title"
                        className="w-full px-4 py-2.5 rounded-lg border border-[#C9A659]/30 bg-staticSecondaryBG/50 text-[#141414] focus:outline-none focus:border-[#C9A659] transition-colors"
                     />
                  </div>
                  <div>
                     <label className="text-sm mb-1.5 block text-[#141414]/70">Subtitle</label>
                     <textarea
                        value={formData.subtitle}
                        onChange={(e) => handleInputChange("subtitle", e.target.value)}
                        placeholder="Enter subtitle"
                        rows={3}
                        className="w-full px-4 py-2.5 rounded-lg border border-[#C9A659]/30 bg-staticSecondaryBG/50 text-[#141414] focus:outline-none focus:border-[#C9A659] transition-colors resize-none"
                     />
                  </div>
               </div>
            </div>

            {/* Live Preview */}
            <div className="bg-white rounded-xl border border-[#C9A659]/20 p-4 sm:p-6">
               <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="text-xs font-semibold tracking-widest text-[#B8975A]">LIVE PREVIEW</span>
                  <div className="flex rounded-lg border border-[#C9A659]/30 overflow-hidden">
                     <button type="button" onClick={() => setPreviewDevice("desktop")} className={`flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-sm transition-colors ${previewDevice === "desktop" ? "bg-[#141414] text-white" : "text-[#141414]/60 hover:bg-staticSecondaryBG"}`}>
                        <Monitor size={14} /> Desktop
                     </button>
                     <button type="button" onClick={() => setPreviewDevice("mobile")} className={`flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-sm transition-colors ${previewDevice === "mobile" ? "bg-[#141414] text-white" : "text-[#141414]/60 hover:bg-staticSecondaryBG"}`}>
                        <Smartphone size={14} /> Mobile
                     </button>
                  </div>
               </div>

               <div className="rounded-lg overflow-hidden border border-[#C9A659]/20">
                  {/* Fake browser bar */}
                  <div className="bg-[#141414] px-3 sm:px-4 py-2.5 flex items-center gap-2">
                     <div className="flex gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                     </div>
                     <div className="flex-1 min-w-0 truncate bg-white/10 rounded px-3 py-1 text-xs text-white/50 max-w-xs">pinacleluxe.com/our-stories</div>
                  </div>

                  <div className={isMobilePreview ? "bg-[#141414]/5" : "bg-staticSecondaryBG"}>
                     {/* Fixed virtual width pe render hota hai, container ke hisaab se scale hota hai */}
                     <PreviewViewport width={isMobilePreview ? MOBILE_PREVIEW_WIDTH : DESKTOP_PREVIEW_WIDTH}>
                        {enabled ? (
                           bannerSrc ? (
                              <div className={`relative w-full ${bannerAspect}`}>
                                 <Image src={bannerSrc} alt="Banner preview" fill sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover" />
                              </div>
                           ) : (
                              <div className={`w-full ${bannerAspect} flex items-center justify-center bg-[#1a1a1a]`}>
                                 <span className="text-white/40 text-sm">No banner image uploaded</span>
                              </div>
                           )
                        ) : (
                           <div className={`w-full ${bannerAspect} flex items-center justify-center bg-[#1a1a1a]`}>
                              <span className="text-white/40 text-sm">Banner is disabled</span>
                           </div>
                        )}

                        {(previews.sectionImageWeb || previews.sectionImageMobile || formData.title || formData.subtitle) && (
                           <div className={`p-6 ${isMobilePreview ? "" : "flex gap-6 items-center"}`}>
                              <div className={`relative min-w-0 ${isMobilePreview ? "w-full aspect-4/3 mb-4" : "flex-1 aspect-video"}`}>
                                 {sectionSrc ? (
                                    <Image src={sectionSrc} alt="Section preview" fill sizes="(max-width: 1280px) 50vw, 640px" className="object-cover rounded-lg" />
                                 ) : (
                                    <div className="w-full h-full rounded-lg bg-[#141414]/10 flex items-center justify-center">
                                       <span className="text-[#141414]/30 text-xs">No image</span>
                                    </div>
                                 )}
                              </div>
                              <div className="flex-1 min-w-0">
                                 <h3 className="text-xl font-semibold text-[#141414] break-words">{formData.title || "Story title"}</h3>
                                 <p className="text-sm text-[#141414]/60 mt-1 break-words">{formData.subtitle || "Story subtitle goes here"}</p>
                              </div>
                           </div>
                        )}
                     </PreviewViewport>
                  </div>
               </div>
            </div>

            {/* Submit */}
            <SaveBar onSave={handleSubmit} saving={saving} saved={saved} />
         </div>
      </AdminLayout>
   );
};

export default StoriesPage;
