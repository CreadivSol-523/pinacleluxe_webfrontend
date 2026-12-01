"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import ProductFilters from "@/components/ProductFilters/ProductFilters";
import Table from "@/components/Table/Table";
import { Product } from "@/Types/Collection/CollectionTypes";
import AddProductModal from "@/components/Modal/AddProductModal";
import { useRouter } from "next/navigation";
import { useBulkDeleteProductHandler, useDeleteProductHandler, useGetProductHandler } from "@/modals/ProductModal";
import DeleteModal from "@/components/Modal/DeleteModal";
import UpdateProductModal from "@/components/Modal/UpdateProductModal";
import { useGetCategoryHandler } from "@/modals/CategoryModal";

const PAGE_SIZE = 10;

type StockFilter = "all" | "in" | "low" | "out";

// ── Stock badge ───────────────────────────────────────────────────────────────
function StockBadge({ stock }: { stock?: number }) {
   const s = stock ?? 0;
   if (s === 0) return <span className="inline-block whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-600">Out of Stock</span>;
   if (s <= 5) return <span className="inline-block whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-600">Low — {s}</span>;
   return <span className="inline-block whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">In Stock — {s}</span>;
}

// ── Helpers (table + mobile card dono yehi use karte hain) ───────────────────
// Badge + stock filter dono ek hi source use karein
const getStock = (p: Product): number => (p as unknown as { stock?: number })?.stock ?? p.variants?.[0]?.stock ?? 0;

const getPrice = (item: Product): string | null => {
   const raw = item.isVariable ? item?.variants?.[0]?.price?.[0]?.price : (item as any)?.pricing?.[0]?.price;
   if (raw === undefined || raw === null || raw === "") return null;
   return typeof raw === "number" ? raw.toLocaleString() : String(raw);
};

// Saare variants ke unique color codes
const getColors = (item: Product): string[] => {
   if (!item.isVariable) return [];
   const seen = new Set<string>();
   const out: string[] = [];
   item.variants?.forEach((variant) =>
      variant.colors?.forEach((c) => {
         const code = c?.hex?.code;
         if (code && !seen.has(code)) {
            seen.add(code);
            out.push(code);
         }
      }),
   );
   return out;
};

// Saare variants ke unique materials
const getMaterials = (item: Product): string[] => {
   if (!item.isVariable) return [];
   return Array.from(new Set((item.variants ?? []).map((v) => v?.material).filter(Boolean) as string[]));
};

const MAX_COLORS = 5;

function ColorDots({ item }: { item: Product }) {
   const colors = getColors(item);
   if (colors.length === 0) return <span className="text-[11px] text-[#5E5F60]">—</span>;
   return (
      <div className="flex items-center gap-1 flex-wrap">
         {colors.slice(0, MAX_COLORS).map((code) => (
            <div key={code} className="w-4 h-4 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: code }} />
         ))}
         {colors.length > MAX_COLORS && <span className="text-[10px] text-[#5E5F60]">+{colors.length - MAX_COLORS}</span>}
      </div>
   );
}

function ProductThumb({ src, size }: { src?: string; size: number }) {
   return (
      <div className="rounded-lg overflow-hidden bg-staticSecondaryBG border border-[#B8975A]/15 shrink-0" style={{ width: size, height: size }}>
         {src ? (
            <Image src={src} alt="product" width={size} height={size} className="w-full h-full object-cover" />
         ) : (
            <div className="w-full h-full flex items-center justify-center">
               <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="1" width="12" height="12" rx="2" stroke="#B8975A" strokeWidth="1.2" strokeOpacity="0.4" />
               </svg>
            </div>
         )}
      </div>
   );
}

// ── Table columns (desktop / large tablet) ───────────────────────────────────
const columns = [
   {
      key: "_id",
      header: "ID",
      className: "whitespace-nowrap",
      render: (_id: string) => <p className="text-[13px] font-medium text-headingColor">{_id?.slice(-4) || "—"}</p>,
   },
   {
      key: "images",
      header: "Image",
      className: "w-20",
      render: (images: string[]) => <ProductThumb src={images?.[0]} size={40} />,
   },
   {
      key: "name",
      header: "Product Name",
      className: "min-w-40",
      render: (name: string) => <p className="text-[13px] font-medium text-headingColor">{name || "—"}</p>,
   },
   {
      key: "price",
      header: "Price",
      className: "whitespace-nowrap",
      render: (_price: number, item: Product) => {
         const price = getPrice(item);
         return <p className="text-[13px] font-serif font-medium text-headingColor">{price ? `Rs ${price}` : "—"}</p>;
      },
   },
   {
      key: "colors",
      header: "Colors",
      className: "min-w-24",
      render: (_colors: unknown, item: Product) => <ColorDots item={item} />,
   },
   {
      key: "material",
      header: "Material",
      className: "min-w-28",
      render: (_material: unknown, item: Product) => {
         const materials = getMaterials(item);
         return <span className="text-[13px] font-serif text-headingColor">{materials.length ? materials.join(", ") : "—"}</span>;
      },
   },
   {
      key: "badge",
      header: "Badge",
      className: "min-w-28",
      render: (badge: string) => (badge ? <span className="inline-block whitespace-nowrap text-[10px] bg-primaryBG text-[#B8975A] px-2.5 py-1 rounded-full">{badge}</span> : <span className="text-[11px] text-[#5E5F60]">—</span>),
   },
   {
      key: "stock",
      header: "Stock",
      className: "whitespace-nowrap",
      render: (_stock: number, item: Product) => <StockBadge stock={getStock(item)} />,
   },
];

// ── Mobile / small tablet card content ───────────────────────────────────────
const renderMobileCard = (item: Product) => {
   const extra = item as unknown as { images?: string[]; badge?: string };
   const price = getPrice(item);
   const materials = getMaterials(item);

   return (
      <div className="flex gap-3">
         <ProductThumb src={extra.images?.[0]} size={64} />

         <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-start justify-between gap-2">
               <p className="text-[13px] font-medium text-headingColor leading-snug break-words">{item.name || "—"}</p>
               <span className="text-[11px] text-[#5E5F60] shrink-0">#{item._id?.slice(-4) || "—"}</span>
            </div>

            <p className="text-[13px] font-serif font-medium text-headingColor">{price ? `Rs ${price}` : "—"}</p>

            <div className="flex items-center gap-2 flex-wrap">
               <StockBadge stock={getStock(item)} />
               {extra.badge && <span className="inline-block whitespace-nowrap text-[10px] bg-primaryBG text-[#B8975A] px-2.5 py-1 rounded-full">{extra.badge}</span>}
            </div>

            {(getColors(item).length > 0 || materials.length > 0) && (
               <div className="flex items-center gap-3 flex-wrap">
                  <ColorDots item={item} />
                  {materials.length > 0 && <span className="text-[12px] text-[#5E5F60] break-words">{materials.join(", ")}</span>}
               </div>
            )}
         </div>
      </div>
   );
};

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ProductManagement() {
   const [search, setSearch] = useState("");
   const [deleteID, setDeleteID] = useState<string | null>(null);
   const [updateData, setUpdateData] = useState<{ _id: string; initialData: Product } | null>(null);
   const [stockFilter, setStockFilter] = useState<StockFilter>("all");
   const [categoryFilter, setCategoryFilter] = useState("all");
   const [selected, setSelected] = useState<string[]>([]);
   const [isBulkDelete, setIsBulkDelete] = useState(false);
   const [currentPage, setCurrentPage] = useState(1);
   const [addOpen, setAddOpen] = useState(false);
   const [categories, setCategories] = useState<{ name: string; slug: string }[]>([{ name: "", slug: "" }]);
   const router = useRouter();

   // ---------- Handle API ------------
   // Get Products API
   const { data, isLoading } = useGetProductHandler({ limit: PAGE_SIZE, page: currentPage, category: categoryFilter === "all" ? "" : categoryFilter });

   // Bulk Delete
   const { handleBulkDeleteProduct, isLoading: BulkDeleteLoading } = useBulkDeleteProductHandler();

   // Delete Product API
   const { handleDeleteProduct, isLoading: isDeleting } = useDeleteProductHandler();

   //  Get Category API
   const { data: CategoryData, error, isError, isLoading: GetCategory, refetch } = useGetCategoryHandler();

   useEffect(() => {
      if (CategoryData?.categories?.length === 0) return;
      const cat = CategoryData?.categories.flatMap((item) => [
         {
            name: item.name,
            slug: item.slug,
         },
         ...(item.children?.map((child) => ({
            name: child.name,
            slug: child.slug,
         })) || []),
      ]);

      setCategories(cat || [{ name: "", slug: "" }]);
   }, [CategoryData?.categories]);

   const productss: Product[] = data?.products ?? [];

   // ── Filter logic ──────────────────────────────────────────────────────────
   // NOTE: category filter API se already apply ho chuka hota hai (useGetProductHandler),
   // isliye yahan dobara category filter NAHI lagana — warna API ka result bhi empty ho jata hai.
   const filtered = useMemo(() => {
      return productss.filter((p: Product) => {
         const stock = getStock(p);
         const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
         const matchStock = stockFilter === "all" || (stockFilter === "out" && stock === 0) || (stockFilter === "low" && stock > 0 && stock <= 5) || (stockFilter === "in" && stock > 5);
         return matchSearch && matchStock;
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [data?.products, search, stockFilter]);

   // ── Table stock filter handler ────────────────────────────────────────────
   const handleTableStatusFilter = (_key: string, value: string | number) => {
      const map: Record<string, StockFilter> = {
         "In Stock": "in",
         "Low Stock": "low",
         "Out of Stock": "out",
         "": "all",
      };
      setStockFilter(map[value as string] ?? "all");
      setCurrentPage(1);
   };

   const handleDeleteSingle = async () => {
      await handleDeleteProduct({ id: deleteID ?? "" });
      setDeleteID(null);
   };

   const handleDeleteSelected = () => {
      if (BulkDeleteLoading) return;

      // handleBulkDeleteProduct({ ids: selected });
      setIsBulkDelete(true);
      console.log(selected);
   };

   return (
      <div className="flex flex-col gap-4 sm:gap-6 w-full min-w-0">
         {/* ── Filters ── */}
         <ProductFilters
            search={search}
            onSearchChange={(v) => {
               setSearch(v);
               setCurrentPage(1);
            }}
            stockFilter={stockFilter}
            onStockChange={(v) => {
               setStockFilter(v);
               setCurrentPage(1);
            }}
            categoryFilter={categoryFilter}
            onCategoryChange={(v) => {
               setCategoryFilter(v);
               setCurrentPage(1);
            }}
            categories={categories.map((item) => item.slug)}
            totalResults={filtered.length}
            selectedCount={selected.length}
            onDeleteSelected={handleDeleteSelected}
            deleteLoading={BulkDeleteLoading}
            onAddProduct={() => setAddOpen(true)}
         />

         {/* ── Table (lg+) / Cards (< lg) ── */}
         <div className="bg-staticSecondaryBG border border-[#B8975A]/15 rounded-xl overflow-hidden w-full min-w-0">
            <Table
               data={filtered}
               columns={columns}
               keyField="_id"
               selectKey="_id"
               tableName="All products"
               tableWidth="w-full min-w-300"
               mobileCardContent={(item) => renderMobileCard(item as Product)}
               isSelect
               actions
               eye
               edit
               tableIDs={(ids) => setSelected(ids)}
               trash
               isLoading={isLoading}
               loadingLength={PAGE_SIZE}
               currentPage={currentPage}
               setCurrentPage={setCurrentPage}
               pageLimit={PAGE_SIZE}
               dataLength={data?.pagination?.total ?? 0}
               setStatusFilter={handleTableStatusFilter}
               onEditClick={(item) => setUpdateData({ _id: item?._id, initialData: item as any })}
               onViewClick={(item) => router.push(`/admin/products/${item._id}`)}
               deleteFunctions={(item) => {
                  setDeleteID(item._id);
               }}
            />
         </div>

         {/* ── Add Product Modal ── */}
         <AddProductModal isOpen={addOpen} onClose={() => setAddOpen(false)} onSuccess={(product, singleVarient) => console.log({ product, singleVarient }, "product,singleVarientproduct,singleVarientproduct,singleVarient")} />
         <DeleteModal isOpen={!!deleteID} onClose={() => setDeleteID(null)} onConfirm={handleDeleteSingle} loading={isDeleting} title="DELETE PRODUCT" description="Are you sure you want to delete this product? This action cannot be undone." />
         <DeleteModal
            isOpen={!!isBulkDelete}
            onClose={() => setIsBulkDelete(false)}
            onConfirm={async () => {
               await handleBulkDeleteProduct({ ids: selected });
               setIsBulkDelete(false);
               setSelected([]);
            }}
            loading={BulkDeleteLoading}
            title="DELETE PRODUCTS"
            description={`Are you sure you want to delete ${selected.length} products? This action cannot be undone.`}
         />
         <UpdateProductModal onSuccess={(product) => console.log(product, "product")} isOpen={!!updateData?._id} onClose={() => setUpdateData(null)} initialData={updateData?.initialData} categoryData={CategoryData?.categories} />
      </div>
   );
}
