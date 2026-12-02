"use client";
import Button from "@/components/Button/Button";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCartStore } from "@/Storage/UseCartStore";
import { Product, VariantSchema } from "@/Types/Collection/CollectionTypes";
import AccessoriesCard from "@/components/Cards/AccessoriesCard/AccessoriesCard";
import { ParamValue } from "next/dist/server/request/params";
import { useNotification } from "@/context/NotificationContext";
import { slugify } from "@/lib/seo/utils";
import { productBreadcrumbs, type SeoProduct } from "@/lib/seo/product";
import Breadcrumbs from "../../../../lib/seo/Breadcrumbs";

const formatPrice = (n: number) => n.toLocaleString("en-US");

// Desktop aur mobile dono images ke liye same `sizes` — taake priority preload ek hi candidate par aaye
const IMAGE_SIZES = "(min-width: 768px) 800px, 100vw";

// `id` prop ProductPage se aata hai; breadcrumb ab real product data se banta hai, isliye id use nahi hoti
const SingleProductSection = ({ data }: { data?: Product; id?: ParamValue }) => {
   const [selectedColor, setSelectedColor] = useState<{ hex: { code: string; colorName: string }; images: (string | File)[] }>({ hex: { code: "", colorName: "" }, images: [] });
   const [selectedMaterials, setSelectedMaterials] = useState<VariantSchema>({
      material: "",
      price: [{ price: 0, region: "", discountValue: 0, discountMode: "" }],
      stock: 0,
      colors: [{ hex: { code: "", colorName: "" }, images: [] }],
   });
   const [showAccessories, setShowAccessories] = useState<boolean>(false);
   const [quantity, setQuantity] = useState(1);
   const [accordion, setAccordion] = useState<number | null>();
   const [current, setCurrent] = useState(0);
   const [activeIndex, setActiveIndex] = useState(0);
   const [visibleImages, setVisibleImages] = useState<Set<number>>(new Set());
   const [images, setImages] = useState<string[]>([]);

   const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
   const startX = useRef(0);

   // ?material=leather — URL se selected material (SEO + shareable link)
   const pathname = usePathname();
   const searchParams = useSearchParams();
   const materialParam = searchParams.get("material");
   // ref: effect ko latest param chahiye lekin param badalne par color reset nahi hona chahiye
   const materialParamRef = useRef(materialParam);
   materialParamRef.current = materialParam;

   const contactFAQs = [
      {
         question: "How can I contact CreadivSol?",
         answer: "We strive to respond to all inquiries promptly, but response times may vary depending on the volume of messages we receive.",
      },
      {
         question: "Do you work with international clients?",
         answer: "Yes, we work with clients from different countries around the world. We handle communication online and deliver projects smoothly, no matter where you are located.",
      },
      {
         question: "What services does CreadivSol offer?",
         answer:
            "CreadivSol offers embroidery digitizing and vector art, custom patches, custom merchandise, web design and development, web applications, mobile app development, SEO and social media marketing, digital marketing and e commerce solutions, SaaS platforms, POS systems, video editing and animation, BPO services, and professional graphic design solutions.",
      },
      {
         question: "How many revisions do you offer?",
         answer: "We offer multiple revisions to ensure complete client satisfaction. Revisions are provided according to the project scope and requirements discussed before starting the project.",
      },
   ];

   const { addToCart, updateQuantity, setCartOpen } = useCartStore();
   const { show } = useNotification();

   const findProduct = data;
   const regionID = (findProduct as any)?.pricing?.[0]?.region?._id || (findProduct as any)?.variants?.[0]?.price?.[0]?.region?._id;

   // Currency selected material ke price se aati hai, fallback product ke pehle price se
   const currency: string = (selectedMaterials?.price?.[0]?.region as any)?.currency || (findProduct?.variants?.[0]?.price?.[0]?.region as any)?.currency || (findProduct as any)?.pricing?.[0]?.region?.currency || "";
   const currencyLabel = currency?.replace("RS", "Rs") || "Rs";

   // ---------- Price + Discount calculation ----------
   const priceInfo: any = selectedMaterials?.material != "" ? selectedMaterials?.price?.[0] : findProduct?.isVariable ? findProduct?.variants?.[0]?.price?.[0] : (findProduct as any)?.pricing?.[0];

   const originalPrice = Number(priceInfo?.price ?? 0);
   const discountValue = Number(priceInfo?.discountValue ?? 0);
   const discountMode = String(priceInfo?.discountMode ?? "").toLowerCase();
   const isPercentage = discountMode === "percentage" || discountMode === "percent";

   const rawDiscountAmount = discountValue > 0 ? (isPercentage ? Math.round((originalPrice * discountValue) / 100) : discountValue) : 0;
   const discountAmount = Math.min(rawDiscountAmount, originalPrice);
   const discountPercent = originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0;
   const hasDiscount = discountAmount > 0;
   const finalPrice = originalPrice - discountAmount;

   const GetCartSingleItem = useCartStore((state) =>
      state.items.find((item) => {
         if (findProduct?.isVariable) {
            return item.id === findProduct._id && (item.colorVariants ?? "") === (selectedColor.hex?.code ?? "") && item.material === selectedMaterials.material;
         }

         return item.id === findProduct?._id;
      }),
   );

   const GetQuantitySelected = useEffectEvent(() => {
      setQuantity(GetCartSingleItem?.quantity || 1);
   });

   useEffect(() => {
      setImages([...((findProduct as any)?.thumbnail ? (findProduct as any).thumbnail : []), ...(findProduct?.images ?? [])]);
   }, [findProduct]);

   useEffect(() => {
      if (images.length === 0) return;

      const observer = new IntersectionObserver(
         (entries) => {
            entries.forEach((entry) => {
               const index = imageRefs.current.findIndex((ref) => ref === entry.target);
               if (index === -1) return;

               if (entry.isIntersecting) {
                  // animation trigger — ek dafa true hone ke baad hamesha true rahega
                  setVisibleImages((prev) => {
                     if (prev.has(index)) return prev;
                     const next = new Set(prev);
                     next.add(index);
                     return next;
                  });
               }
            });

            // active index (border wala) ka logic alag rakho, most-visible wala
            const visibleEntries = entries.filter((e) => e.isIntersecting);
            if (visibleEntries.length > 0) {
               const mostVisible = visibleEntries.reduce((prev, curr) => (curr.intersectionRatio > prev.intersectionRatio ? curr : prev));
               const activeIdx = imageRefs.current.findIndex((ref) => ref === mostVisible.target);
               if (activeIdx !== -1) setActiveIndex(activeIdx);
            }
         },
         { threshold: 0.15 }, // 15% visible hote hi trigger, low rakho taake early fire ho
      );

      imageRefs.current.forEach((ref) => ref && observer.observe(ref));
      return () => observer.disconnect();
   }, [images.length]);

   useEffect(() => {
      GetQuantitySelected();
   }, [GetCartSingleItem]);

   useEffect(() => {
      const variants = findProduct?.variants ?? [];
      // URL ke ?material= se match karo, warna pehla variant (default)
      const wanted = slugify(materialParamRef.current ?? "");
      const activeVariant = findProduct?.isVariable ? (variants.find((v) => slugify(v.material) === wanted) ?? variants[0]) : undefined;

      if (activeVariant) {
         // default color ka code set karo taake cart item match ho
         const firstColor = activeVariant.colors?.[0];
         setSelectedColor({
            hex: { code: firstColor?.hex?.code || "", colorName: firstColor?.hex?.colorName || "" },
            images: firstColor?.images || [],
         });
         setSelectedMaterials({
            material: activeVariant.material,
            price: activeVariant.price,
            colors: activeVariant.colors,
            stock: findProduct?.stock,
         });
      } else {
         setSelectedMaterials({
            material: "",
            price: [
               {
                  price: originalPrice,
                  region: (findProduct as any)?.pricing?.[0]?.region ?? 0,
                  discountValue: discountValue,
                  discountMode: (findProduct as any)?.pricing?.[0]?.discountMode ?? 0,
               },
            ],
            colors: [],
            stock: findProduct?.stock,
         });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [findProduct]);

   // Update Quantity
   // cart item ki apni fields (id/color/material/currency) use karo, taake key hamesha match ho
   const handleIncreaseQuantity = () => {
      if (!GetCartSingleItem) return;
      const currentQty = GetCartSingleItem.quantity;
      const updateProductQuantity = currentQty < (selectedMaterials?.stock ?? 0) ? currentQty + 1 : currentQty;
      setQuantity(updateProductQuantity);
      updateQuantity(GetCartSingleItem.id, updateProductQuantity, GetCartSingleItem.colorVariants, GetCartSingleItem.material, GetCartSingleItem.currency);
   };

   const handleDecreaseQuantity = () => {
      if (!GetCartSingleItem) return;
      const currentQty = GetCartSingleItem.quantity;
      const updateProductQuantity = currentQty <= 1 ? 1 : currentQty - 1;
      setQuantity(updateProductQuantity);
      updateQuantity(GetCartSingleItem.id, updateProductQuantity, GetCartSingleItem.colorVariants, GetCartSingleItem.material, GetCartSingleItem.currency);
   };

   const goTo = (idx: number) => {
      setCurrent(Math.max(0, Math.min(images.length - 1, idx)));
   };

   const handleTouchStart = (e: React.TouchEvent) => {
      startX.current = e.touches[0].clientX;
   };

   const handleTouchEnd = (e: React.TouchEvent) => {
      const diff = startX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
   };

   // Scroll function add karo
   const scrollToImage = (index: number) => {
      imageRefs.current[index]?.scrollIntoView({
         behavior: "smooth",
         block: "center",
      });
   };

   // ---------- SEO helpers ----------
   const productName = findProduct?.name ?? "Product";
   const materialAlt = findProduct?.isVariable && selectedMaterials.material ? ` in ${selectedMaterials.material}` : "";
   const colorAlt = selectedColor.hex?.colorName ? ` ${selectedColor.hex.colorName}` : "";
   const imageAlt = (i: number) => `${productName}${materialAlt}${colorAlt} - view ${i + 1} of ${images.length} | Pinacle Luxe`;

   // Har material ka apna crawlable URL: ?material=slug
   const materialHref = (material: string) => `${pathname}?material=${encodeURIComponent(slugify(material))}`;

   const selectMaterial = (materials: VariantSchema) => {
      setSelectedMaterials({
         material: materials.material,
         price: materials.price,
         colors: materials.colors,
         stock: findProduct?.stock,
      });
      // material change par us material ka pehla color select karo
      // (warna purana color is material ki colors list mein nahi hota)
      const firstHex = materials.colors?.[0]?.hex;
      if (firstHex) {
         setSelectedColor((prev) => {
            const stillAvailable = materials.colors?.some((c) => c.hex?.code === prev.hex?.code);
            return stillAvailable ? prev : { hex: firstHex, images: materials.colors?.[0]?.images || prev.images };
         });
      }
   };

   return (
      <section className="  flex relative items-start xl:gap-12 gap-5 max-md:flex-col bg-white!">
         <div className="lg:pl-5 pl-0 flex flex-col xl:w-auto w-15 gap-2 max-xl:items-center max-xl:justify-center sticky top-30 max-xl:h-[calc(100vh-150px)] overflow-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[950px]:hidden">
            {images.map((src, i) => (
               <div key={i} onClick={() => scrollToImage(i)} className="cursor-pointer">
                  {/* Thumbnails duplicate images hain — empty alt (decorative), taake keyword-stuffing na ho */}
                  <Image src={src as string} width={100} height={120} sizes="100px" alt="" className={`xl:flex hidden border transition-all duration-300 ${activeIndex === i ? "border-textBlack" : "border-transparent"}`} />
                  <div className={`w-4 h-4 bg-transparent border border-textBlack rounded-full xl:hidden flex justify-center items-center `}>
                     <div className={`rounded-full transition-all duration-300 ${activeIndex === i ? "bg-textBlack  w-full h-full" : "bg-transparent  w-0 h-0"}`} />
                  </div>
               </div>
            ))}
         </div>
         <div className="flex-col gap-5 md:flex hidden">
            {images.map((src, i) => (
               <div
                  key={i}
                  ref={(el) => {
                     imageRefs.current[i] = el;
                  }}
                  className={`transition-all duration-700 ease-out ${visibleImages.has(i) ? "opacity-100 translate-y-0" : "opacity-10 translate-y-8"}`}
               >
                  {/* Pehli image LCP hai — priority; baqi lazy */}
                  <Image src={src as string} width={800} height={1000} sizes={IMAGE_SIZES} priority={i === 0} alt={imageAlt(i)} className="object-contain" />
               </div>
            ))}
         </div>
         <div className="md:hidden w-full">
            {/* Scroller */}
            <div className="overflow-hidden " onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
               <div className="flex transition-transform duration-300 ease-in-out" style={{ transform: `translateX(-${current * 100}%)` }}>
                  {images.map((src, i) => (
                     <div key={i} className="min-w-full">
                        <Image src={src as string} width={800} height={1000} sizes={IMAGE_SIZES} priority={i === 0} alt={imageAlt(i)} className="w-full object-cover" />
                     </div>
                  ))}
               </div>
            </div>
            {/* Dots */}
            <div className="flex justify-center gap-1.5 mt-3">
               {images.map((_, i) => (
                  <button key={i} type="button" aria-label={`Show image ${i + 1}`} onClick={() => goTo(i)} className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-5 bg-black" : "w-2 bg-gray-300"}`} />
               ))}
            </div>
         </div>
         <div className="lg:pr-10 pr-5 max-md:px-5 flex flex-col gap-10 md:w-200 sticky top-10 md:max-h-[calc(100vh-50px)] pb-10 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Visible breadcrumb. BreadcrumbList JSON-LD server par page.tsx se aata hai (isliye schema={false}) */}
            <Breadcrumbs items={findProduct ? productBreadcrumbs(findProduct as unknown as SeoProduct) : []} schema={false} className="text-[#5E5F60]! lg:flex hidden" linkClassName="hover:underline" />

            <div className="flex flex-col gap-3">
               {/* Page ka ek hi h1 */}
               <h1 className="text-headingColor">{findProduct?.name}</h1>

               {/* Pricing */}
               <div className="flex flex-col gap-1.5">
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-2">
                     <span className="text-[24px] font-semibold leading-none text-headingColor">
                        {currencyLabel} {formatPrice(finalPrice)}
                     </span>
                     {hasDiscount && (
                        <>
                           <span className="text-[16px] leading-none text-gray-400 line-through">
                              {currencyLabel} {formatPrice(originalPrice)}
                           </span>
                           <span className="rounded-full bg-BtnBlack px-2.5 py-1 text-xs font-medium tracking-wide text-white">-{discountPercent}% OFF</span>
                        </>
                     )}
                  </div>
                  {hasDiscount && (
                     <p className="text-[12px]! text-green-700">
                        You save {currencyLabel} {formatPrice(discountAmount)}
                     </p>
                  )}
               </div>
            </div>
            <p className="text-textBlack">{findProduct?.description}</p>
            {findProduct?.isVariable && (
               <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                     <p className="text-headingColor">Color{selectedColor.hex?.colorName ? ` - ${selectedColor.hex.colorName}` : ""}</p>
                     <div className="flex items-center flex-wrap gap-2">
                        {selectedMaterials?.colors?.map((item, i) =>
                           selectedColor.hex?.code === item.hex?.code ? (
                              <div className="w-6 h-6 border-2 border-gray-500 cursor-pointer  rounded-full flex items-center justify-center" key={item.hex?.code}>
                                 <div className="w-4 h-4 rounded-full" style={{ background: item.hex?.code }} />
                              </div>
                           ) : (
                              <div
                                 onClick={() => {
                                    setSelectedColor({ hex: item.hex, images: item.images });
                                    setImages([...((item.images as any) ?? [])]);
                                 }}
                                 className="w-6 h-6 cursor-pointer rounded-full"
                                 style={{ background: item.hex?.code }}
                                 key={i}
                              />
                           ),
                        )}
                     </div>
                  </div>
                  <div className="flex flex-col gap-2">
                     <p className="text-headingColor">Material:</p>
                     <div className="flex items-center flex-wrap  gap-3.5">
                        {findProduct?.isVariable &&
                           findProduct?.variants.map((materials, i) => (
                              // Link = crawlable URL (?material=...), onClick = instant UI update. replace + scroll={false} => history spam nahi, page jump nahi
                              <Link
                                 key={i}
                                 href={materialHref(materials.material)}
                                 replace
                                 scroll={false}
                                 aria-current={selectedMaterials.material === materials.material ? "true" : undefined}
                                 className={`cursor-pointer active:scale-99 py-2 px-6 rounded-full border-2 ${selectedMaterials.material === materials.material ? "border-BtnBlack bg-BtnBlack" : "border-gray-400 bg-white"} `}
                                 onClick={() => selectMaterial(materials)}
                              >
                                 <p className={`${selectedMaterials.material === materials.material ? "text-white" : "text-textBlack"}  tracking-wide`}>{materials.material}</p>
                              </Link>
                           ))}
                     </div>
                  </div>
               </div>
            )}
            <div className="flex gap-5 2xl:w-150 max-md:flex-col">
               <div className="flex items-center gap-3 px-6 py-2 border-2 border-gray-400 rounded-full w-fit">
                  <Minus
                     className="w-4 h-4 cursor-pointer"
                     onClick={() => {
                        if (GetCartSingleItem) {
                           handleDecreaseQuantity();
                        } else {
                           setQuantity((prev) => Math.max(1, prev - 1));
                        }
                     }}
                  />
                  <p className="min-w-6 text-center whitespace-nowrap">{GetCartSingleItem?.quantity ?? quantity}</p>
                  <Plus
                     onClick={() => {
                        if (GetCartSingleItem) {
                           handleIncreaseQuantity();
                        } else {
                           setQuantity((prev) => (prev < (selectedMaterials?.stock ?? 0) ? prev + 1 : prev));
                        }
                     }}
                     className="w-4 h-4 cursor-pointer"
                  />
               </div>
               <Button
                  name={GetCartSingleItem ? "Add more" : "Add To Bag"}
                  className="w-full"
                  onClick={() => {
                     const availableStock = selectedMaterials?.stock ?? 0;
                     if (availableStock <= 0) {
                        show({
                           type: "toast",
                           variant: "error",
                           title: "Out of Stock",
                           message: "This product is currently out of stock.",
                        });
                        return;
                     }

                     if (GetCartSingleItem) {
                        if (GetCartSingleItem.quantity >= availableStock) {
                           show({
                              type: "toast",
                              variant: "error",
                              title: "Limit Reached",
                              message: `Cannot add more. Only ${availableStock} item(s) in stock.`,
                           });
                           return;
                        }
                        handleIncreaseQuantity();
                        setCartOpen(true);
                     } else {
                        const result = addToCart(
                           {
                              id: findProduct?._id || "",
                              name: findProduct?.name || "",
                              images: (findProduct as any)?.images?.[0] || "",
                              colorVariants: findProduct?.isVariable ? selectedColor.hex?.code || "" : "",
                              material: findProduct?.isVariable ? selectedMaterials.material : "",
                              // discounted price cart mein jayegi
                              price: finalPrice,
                              stock: availableStock,
                              regionId: regionID,
                              currency,
                           },
                           quantity,
                        );

                        if (!result.success) {
                           show({
                              type: "toast",
                              variant: "error",
                              title: "Out of Stock",
                              message: result.message || "This product is out of stock.",
                           });
                           return;
                        }

                        setCartOpen(true);
                     }
                  }}
               />
            </div>
            <div>
               <div className=" text-white">
                  <div className="flex items-center gap-2 pl-6 border-b border-gray-400 pb-4 cursor-pointer">
                     <Image src={"/Icons/SendIcon.svg"} width={20} height={20} alt="Share on WhatsApp" />
                     <p className="text-textBlack font-semibold!">Share on Whatsapp</p>
                  </div>
                  <div className="flex flex-col ">
                     {findProduct?.accessories && findProduct.accessories.length > 0 && (
                        <div className={`${showAccessories ? "mb-2" : "pb-0"} transition-all duration-500    rounded-xl`}>
                           <span className={`${showAccessories && "text-headingColor"} transition-all duration-700  flex items-center justify-between  py-4 px-6 cursor-pointer`} onClick={() => setShowAccessories(!showAccessories)}>
                              <p className=" text-headingColor font-semibold!">Add Accessories</p>
                              <ChevronDown className={showAccessories ? "transition-transform duration-300 rotate-0 text-headingColor" : " transition-transform duration-300 rotate-180 text-headingColor"} />
                           </span>
                           <div className={`${showAccessories ? "max-h-50 opacity-100  pb-4" : "max-h-0 opacity-0"} px-6  overflow-y-auto overflow-x-hidden flex flex-col gap-3 text-headingColor relative transition-normal duration-700 `}>
                              {findProduct?.accessories?.map((item) => (
                                 <AccessoriesCard selectedColor={selectedColor} currency={currency} selectedMaterials={selectedMaterials} product={item} isButton key={item?._id + "123"} />
                              ))}
                           </div>
                           <Separator className="bg-gray-400" />
                        </div>
                     )}
                     {contactFAQs.map((item, index) => (
                        <div key={index} className={`${accordion == index + 1 ? "mb-2" : "pb-0"} transition-all duration-500    rounded-xl`}>
                           <span className={`${accordion == index + 1 && "text-headingColor"} transition-all duration-700  flex items-center justify-between  py-4 px-6 cursor-pointer`} onClick={() => setAccordion((prev) => (prev === index + 1 ? null : index + 1))}>
                              <p className=" text-headingColor font-semibold!">{item?.question}</p>
                              <ChevronDown className={accordion == index + 1 ? "transition-transform duration-300 rotate-0 text-headingColor" : " transition-transform duration-300 rotate-180 text-headingColor"} />
                           </span>
                           <p className={`${accordion === index + 1 ? "max-h-100 opacity-100  pb-4" : "max-h-0 opacity-0"} px-6  overflow-hidden text-headingColor relative transition-normal duration-700 `}>{item?.answer}</p>
                           <Separator className="bg-gray-400" />
                        </div>
                     ))}
                  </div>
               </div>
            </div>
         </div>
      </section>
   );
};

export default SingleProductSection;
