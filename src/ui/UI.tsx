"use client";

import { useEffect, useMemo, useState } from "react";
import { OrderStatus, PaymentStatus } from "@/Types/Order/OrderType";
import { TopBarConfig } from "@/Types/WebSection/WebSection";

export const Label = ({ children }: { children: React.ReactNode }) => <p className="text-[11px] tracking-[0.08em] uppercase text-[#5E5F60] mb-1.5">{children}</p>;

export function ColorPicker({ label, value, onChange, presets }: { label: string; value: string; onChange: (v: string) => void; presets: string[] }) {
   return (
      <div>
         <Label>{label}</Label>
         <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
            {/* Custom picker */}
            <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#B8975A]/20 shrink-0">
               <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 w-[200%] h-[200%] -top-2 -left-2 cursor-pointer opacity-0" />
               <div className="w-full h-full rounded-lg" style={{ backgroundColor: value }} />
            </div>
            <p className="text-[12px] font-mono text-[#5E5F60] w-20">{value}</p>
            {/* Presets — mobile pe agli line mein full width */}
            <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
               {presets.map((c) => (
                  <button key={c} onClick={() => onChange(c)} title={c} aria-label={c} className={`w-8 h-8 sm:w-7 sm:h-7 rounded-md border-2 transition-all ${value === c ? "border-[#B8975A] scale-110" : "border-transparent hover:border-[#B8975A]/40"}`} style={{ backgroundColor: c }} />
               ))}
            </div>
         </div>
      </div>
   );
}

export const FieldInput = ({ value, onChange, placeholder, error, maxLength }: { value: string; onChange: (v: string) => void; placeholder?: string; error?: string; maxLength?: number }) => (
   <div>
      <input
         type="text"
         value={value}
         onChange={(e) => onChange(maxLength ? e.target.value.slice(0, maxLength) : e.target.value)}
         placeholder={placeholder}
         className={`w-full px-3.5 py-2.5 text-[13px] bg-[#F5F0E8] border rounded-lg text-headingColor placeholder:text-[#5E5F60]/60 focus:outline-none transition-colors
            ${error ? "border-red-400" : "border-[#B8975A]/20 focus:border-[#B8975A]/60"}`}
      />
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
   </div>
);

export const Toggle = ({ active, onChange }: { active: boolean; onChange: () => void }) => (
   <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={onChange}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0 cursor-pointer
         ${active ? "bg-[#B8975A]" : "bg-[#5E5F60]/30"}`}
   >
      <span
         className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200
            ${active ? "translate-x-5" : "translate-x-0"}`}
      />
   </button>
);

// saveLabel / onCancel optional hain, purane usage pe koi farq nahi padta
export function SaveBar({ onSave, saving, saved, saveLabel = "Save Changes", onCancel, cancelLabel = "Cancel" }: { onSave: () => void; saving: boolean; saved: boolean; saveLabel?: string; onCancel?: () => void; cancelLabel?: string }) {
   return (
      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#B8975A]/10 mt-2">
         {saved && (
            <span className="flex items-center gap-1.5 text-[12px] text-green-500">
               <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7l3.5 3.5L12 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
               </svg>
               Saved
            </span>
         )}
         {onCancel && (
            <button type="button" onClick={onCancel} disabled={saving} className="px-5 py-2.5 text-[12px] font-medium tracking-[0.04em] rounded-lg border border-[#B8975A]/30 text-headingColor hover:bg-[#B8975A]/10 transition-colors disabled:opacity-60">
               {cancelLabel}
            </button>
         )}
         <button onClick={onSave} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-primaryBG text-[#B8975A] text-[12px] font-medium tracking-[0.04em] rounded-lg hover:bg-headingColor transition-colors disabled:opacity-60">
            {saving ? (
               <>
                  <svg className="animate-spin" width="13" height="13" viewBox="0 0 14 14" fill="none">
                     <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 8" />
                  </svg>
                  Saving...
               </>
            ) : (
               <>
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                     <path d="M2 7l3.5 3.5L11 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {saveLabel}
               </>
            )}
         </button>
      </div>
   );
}

// ── Top Bar Preview ───────────────────────────────────────────────────────────

export function TopBarPreview({ config }: { config: TopBarConfig }) {
   return (
      <div className="rounded-xl overflow-hidden border border-[#B8975A]/10">
         {/* Browser chrome mockup */}
         <div className="bg-[#2A2A2A] px-3 py-2 flex items-center gap-2">
            <div className="flex gap-1.5 shrink-0">
               <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
               <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
               <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
            </div>
            <div className="flex-1 min-w-0 truncate mx-2 bg-[#3A3A3A] rounded px-3 py-1 text-[10px] text-[#888]">pinacleluxe.com</div>
         </div>
         {/* Top bar */}
         <div
            className="py-2.5 px-3 sm:px-4 text-center text-[11px] sm:text-[12px] font-medium tracking-[0.05em] transition-all duration-300 wrap-break-word"
            style={{
               backgroundColor: config.enabled ? config.bgColor : "#2C2C2C",
               color: config.enabled ? config.textColor : "#666",
               opacity: config.enabled ? 1 : 0.5,
            }}
         >
            {config.enabled ? config.message || "Your announcement text will appear here..." : "Top bar is disabled"}
         </div>
         {/* Fake nav — chhoti screen pe nav links hide */}
         <div className="bg-[#F5F0E8] px-4 py-3 flex items-center justify-between gap-3">
            <div className="w-20 h-3 bg-[#B8975A]/30 rounded" />
            <div className="hidden sm:flex gap-4">
               {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-2 bg-[#5E5F60]/20 rounded" />
               ))}
            </div>
            <div className="w-16 h-3 bg-[#B8975A]/20 rounded" />
         </div>
      </div>
   );
}

export const SectionCard = ({ children, title, description }: { children: React.ReactNode; title: string; description: string }) => (
   <div className="bg-staticSecondaryBG rounded-2xl border border-[#B8975A]/15 overflow-hidden w-full min-w-0">
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#B8975A]/10 flex items-center gap-3">
         <div className="w-1 h-8 rounded-full bg-[#B8975A]/60 shrink-0" />
         <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-headingColor tracking-[0.02em]">{title}</h3>
            <p className="text-[11px] text-[#5E5F60] mt-0.5">{description}</p>
         </div>
      </div>
      <div className="px-4 sm:px-6 py-4 sm:py-5">{children}</div>
   </div>
);

// ── Info row ──────────────────────────────────────────────────────────────────
export function InfoRow({ label, value }: { label: string; value: string }) {
   return (
      <div className="flex items-center justify-between gap-3 py-2.5 border-b border-[#B8975A]/8 last:border-0">
         <p className="text-[11px] text-[#5E5F60]">{label}</p>
         <p className="text-[12px] font-medium text-headingColor text-right wrap-break-word min-w-0">{value}</p>
      </div>
   );
}

export function InfoIconRow({ icon, value }: { icon: React.ReactNode; value: string }) {
   return (
      <div className="flex items-center gap-2.5">
         <span className="text-[#5E5F60] shrink-0">{icon}</span>
         <p className="text-[12px] text-headingColor wrap-break-word min-w-0">{value}</p>
      </div>
   );
}

type BadgeStatus = OrderStatus | PaymentStatus;

const STATUS_STYLE: Record<BadgeStatus, string> = {
   // Order status
   Pending: "bg-amber-50 text-amber-700", // order aur payment dono mein same
   Processing: "bg-blue-50 text-blue-700",
   Shipped: "bg-purple-50 text-purple-700",
   Delivered: "bg-green-50 text-green-700",
   Cancelled: "bg-red-50 text-red-600",

   // Payment status
   Paid: "bg-green-50 text-green-700",
   Failed: "bg-red-50 text-red-600",
   Refunded: "bg-slate-100 text-slate-600",
};

const FALLBACK_STYLE = "bg-gray-100 text-gray-600";

export function StatusBadge({ status }: { status: BadgeStatus | string }) {
   const style = STATUS_STYLE[status as BadgeStatus] ?? FALLBACK_STYLE;

   return <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full w-fit ${style}`}>{status}</span>;
}

// Optional: payment ke liye alag naam, taake page mein code readable rahe
export function PaymentBadge({ status }: { status: PaymentStatus | string }) {
   return <StatusBadge status={status} />;
}

// ══════════════════════════════════════════════════════════════════════════════
// Neeche ke components Menu page ke liye add kiye gaye hain
// ══════════════════════════════════════════════════════════════════════════════

// ── Button ────────────────────────────────────────────────────────────────────
type ButtonVariant = "primary" | "secondary" | "danger";

const BUTTON_STYLE: Record<ButtonVariant, string> = {
   primary: "bg-primaryBG text-[#B8975A] hover:bg-headingColor",
   secondary: "border border-[#B8975A]/30 text-headingColor hover:bg-[#B8975A]/10",
   danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
   children,
   onClick,
   variant = "primary",
   loading = false,
   disabled = false,
   type = "button",
   className = "",
}: {
   children: React.ReactNode;
   onClick?: () => void;
   variant?: ButtonVariant;
   loading?: boolean;
   disabled?: boolean;
   type?: "button" | "submit";
   className?: string;
}) {
   return (
      <button type={type} onClick={onClick} disabled={disabled || loading} className={`flex items-center justify-center gap-2 px-5 py-2.5 text-[12px] font-medium tracking-[0.04em] rounded-lg transition-colors disabled:opacity-60 ${BUTTON_STYLE[variant]} ${className}`}>
         {loading && (
            <svg className="animate-spin" width="13" height="13" viewBox="0 0 14 14" fill="none">
               <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 8" />
            </svg>
         )}
         {children}
      </button>
   );
}

// ── Icon button (edit, delete, up/down arrows) ───────────────────────────────
export function IconButton({ children, onClick, title, disabled = false, tone = "default" }: { children: React.ReactNode; onClick: () => void; title: string; disabled?: boolean; tone?: "default" | "danger" }) {
   return (
      <button
         type="button"
         onClick={onClick}
         disabled={disabled}
         title={title}
         aria-label={title}
         className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-colors shrink-0 disabled:opacity-30 disabled:cursor-not-allowed
            ${tone === "danger" ? "border-red-200 text-red-500 hover:bg-red-50" : "border-[#B8975A]/20 text-[#5E5F60] hover:bg-[#B8975A]/10 hover:text-headingColor"}`}
      >
         {children}
      </button>
   );
}

// ── Select ────────────────────────────────────────────────────────────────────
export const SelectInput = ({ value, onChange, options, error }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; error?: string }) => (
   <div>
      <select
         value={value}
         onChange={(e) => onChange(e.target.value)}
         className={`w-full px-3.5 py-2.5 text-[13px] bg-[#F5F0E8] border rounded-lg text-headingColor focus:outline-none transition-colors cursor-pointer
            ${error ? "border-red-400" : "border-[#B8975A]/20 focus:border-[#B8975A]/60"}`}
      >
         {options.map((o) => (
            <option key={o.value} value={o.value}>
               {o.label}
            </option>
         ))}
      </select>
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
   </div>
);

// ── Multi select (searchable, chips ke sath) ─────────────────────────────────
export interface MultiSelectOption {
   value: string;
   label: string;
}

export function MultiSelect({ options, selected, onChange, placeholder = "Search...", emptyText = "No options found", error }: { options: MultiSelectOption[]; selected: string[]; onChange: (v: string[]) => void; placeholder?: string; emptyText?: string; error?: string }) {
   const [query, setQuery] = useState("");

   const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();
      return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
   }, [options, query]);

   const selectedOptions = selected.map((v) => options.find((o) => o.value === v)).filter((o): o is MultiSelectOption => Boolean(o));

   const toggle = (value: string) => onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

   return (
      <div>
         {selectedOptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
               {selectedOptions.map((o) => (
                  <span key={o.value} className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-[11px] rounded-full bg-[#B8975A]/10 text-[#8A6D3B]">
                     {o.label}
                     <button type="button" onClick={() => toggle(o.value)} aria-label={`Remove ${o.label}`} className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-[#B8975A]/20 transition-colors">
                        <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                           <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                     </button>
                  </span>
               ))}
            </div>
         )}

         <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className={`w-full px-3.5 py-2 text-[12px] bg-[#F5F0E8] border rounded-lg text-headingColor placeholder:text-[#5E5F60]/60 focus:outline-none transition-colors
               ${error ? "border-red-400" : "border-[#B8975A]/20 focus:border-[#B8975A]/60"}`}
         />

         <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-[#B8975A]/15 bg-[#F5F0E8]">
            {filtered.length === 0 ? (
               <p className="px-3.5 py-3 text-[12px] text-[#5E5F60]">{emptyText}</p>
            ) : (
               filtered.map((o) => {
                  const checked = selected.includes(o.value);
                  return (
                     <button key={o.value} type="button" onClick={() => toggle(o.value)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-[12px] text-headingColor hover:bg-[#B8975A]/10 transition-colors">
                        <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${checked ? "bg-[#B8975A] border-[#B8975A] text-white" : "border-[#B8975A]/40"}`}>
                           {checked && (
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                 <path d="M2 5.5l2 2L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                           )}
                        </span>
                        <span className="min-w-0 wrap-break-word">{o.label}</span>
                     </button>
                  );
               })
            )}
         </div>

         {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
      </div>
   );
}

// ── Small tag / pill ─────────────────────────────────────────────────────────
type TagTone = "gold" | "green" | "gray" | "blue";

const TAG_STYLE: Record<TagTone, string> = {
   gold: "bg-[#B8975A]/15 text-[#8A6D3B]",
   green: "bg-green-50 text-green-700",
   gray: "bg-gray-100 text-gray-600",
   blue: "bg-blue-50 text-blue-700",
};

export function TagBadge({ children, tone = "gray" }: { children: React.ReactNode; tone?: TagTone }) {
   return <span className={`text-[10px] font-medium tracking-[0.04em] uppercase px-2 py-0.5 rounded-full w-fit ${TAG_STYLE[tone]}`}>{children}</span>;
}

// ── Inline alert ─────────────────────────────────────────────────────────────
export function InlineAlert({ children, tone = "error" }: { children: React.ReactNode; tone?: "error" | "success" }) {
   return <div className={`px-3.5 py-2.5 rounded-lg border text-[12px] wrap-break-word ${tone === "error" ? "bg-red-50 border-red-200 text-red-600" : "bg-green-50 border-green-200 text-green-700"}`}>{children}</div>;
}

// ── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
   return (
      <div className="flex flex-col items-center text-center py-10 px-4">
         <div className="w-11 h-11 rounded-full bg-[#B8975A]/10 text-[#B8975A] flex items-center justify-center mb-3">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
               <rect x="1" y="2" width="14" height="3" rx="1" stroke="currentColor" strokeWidth="1.2" />
               <path d="M3 8.5h10M3 11.5h10M3 14h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
         </div>
         <p className="text-[14px] font-semibold text-headingColor">{title}</p>
         <p className="text-[12px] text-[#5E5F60] mt-1 max-w-xs">{description}</p>
         {action && <div className="mt-4">{action}</div>}
      </div>
   );
}

// ── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, description, children, maxWidth = "max-w-2xl" }: { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode; maxWidth?: string }) {
   useEffect(() => {
      if (!open) return;

      const onKey = (e: KeyboardEvent) => {
         if (e.key === "Escape") onClose();
      };
      document.addEventListener("keydown", onKey);

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
         document.removeEventListener("keydown", onKey);
         document.body.style.overflow = prevOverflow;
      };
   }, [open, onClose]);

   if (!open) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
         <div onClick={onClose} className="absolute inset-0 bg-black/50" />
         <div role="dialog" aria-modal="true" aria-label={title} className={`relative w-full ${maxWidth} max-h-[92vh] flex flex-col bg-staticSecondaryBG rounded-t-2xl sm:rounded-2xl border border-[#B8975A]/15 shadow-xl overflow-hidden`}>
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#B8975A]/10 flex items-center gap-3">
               <div className="w-1 h-8 rounded-full bg-[#B8975A]/60 shrink-0" />
               <div className="min-w-0 flex-1">
                  <h3 className="text-[14px] font-semibold text-headingColor tracking-[0.02em]">{title}</h3>
                  {description && <p className="text-[11px] text-[#5E5F60] mt-0.5">{description}</p>}
               </div>
               <button type="button" onClick={onClose} aria-label="Close" className="text-[#5E5F60] hover:text-headingColor transition-colors p-1 shrink-0">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                     <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
               </button>
            </div>
            <div className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto">{children}</div>
         </div>
      </div>
   );
}

// ── Confirm dialog ───────────────────────────────────────────────────────────
export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", loading = false, onConfirm, onCancel }: { open: boolean; title: string; message: string; confirmLabel?: string; loading?: boolean; onConfirm: () => void; onCancel: () => void }) {
   return (
      <Modal open={open} onClose={loading ? () => {} : onCancel} title={title} maxWidth="max-w-md">
         <p className="text-[13px] text-[#5E5F60] wrap-break-word">{message}</p>
         <div className="flex flex-wrap items-center justify-end gap-3 pt-5 mt-5 border-t border-[#B8975A]/10">
            <Button variant="secondary" onClick={onCancel} disabled={loading}>
               Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm} loading={loading}>
               {confirmLabel}
            </Button>
         </div>
      </Modal>
   );
}
