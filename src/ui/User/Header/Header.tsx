"use client";
import { useGetPublicMenuHandler } from "@/modals/MenuModal";
import { useCartStore } from "@/Storage/UseCartStore";
import { useFavoriteStore } from "@/Storage/UseFavoriteStore";
import { Minus, Plus, TextAlignJustify, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";

type LeafItem = { name: string; href: string; image?: string };
type NestedItem = { label: { name: string; href: string }; children: LeafItem[] | NestedItem[] };
type NavItem = { id: string; label: { name: string; href: string; type: string }; children: (LeafItem | NestedItem)[] };

const DEFAULT_NAV_IMAGE = "/Dummy/Product/ProductImg2.png";

// The menu `type` goes into the URL; the collection page uses it to fetch products of that type
const getMenuHref = (type: string) => `/collection/${type}`;

// Special text colors for specific menu types (everything else uses the default color)
const NAV_LINK_COLORS: Record<string, string> = {
   "new-arrivals": "text-[#6B4613]",
   "archive-sale": "text-[#840D0D]",
};

// Defined outside Header so its open/closed state isn't reset every time Header re-renders
function AccordionItem({ label, children, depth = 0, onNavigate }: { label: { name: string; href: string }; children?: (LeafItem | NestedItem)[]; depth?: number; onNavigate?: () => void }) {
   const [open, setOpen] = useState(depth === 0);
   const hasChildren = Boolean(children && children.length > 0);

   return (
      <div className={`${depth === 0 ? "border-b border-gray-200" : ""}`}>
         {/* Row */}
         <div className={`flex items-center justify-between cursor-pointer ${depth === 0 ? "py-4 px-5" : depth === 1 ? "py-3 pl-8 pr-5" : "py-2 px-11"}`} onClick={() => hasChildren && setOpen((p) => !p)}>
            {hasChildren && <span className={`${depth === 0 ? "text-[15px] text-textBlack!" : depth === 1 ? "text-[14px] text-textBlack!" : "text-[13px] text-textBlack!"}`}>{label.name}</span>}
            {!hasChildren && (
               <Link href={label.href} onClick={onNavigate} className={`${depth === 0 ? "text-[15px] text-textBlack!" : depth === 1 ? "text-[14px]  text-textBlack!" : "text-[13px] text-textBlack!"}`}>
                  {label.name}
               </Link>
            )}
            {hasChildren && (open ? <Minus size={16} className="text-gray-500 shrink-0" /> : <Plus size={16} className="text-gray-500 shrink-0" />)}
         </div>

         {/* Children — grid-rows animation, so long lists are never cut off (no max-height cap) */}
         {hasChildren && (
            <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
               <div className="overflow-hidden min-h-0">
                  <div className={`${depth === 1 ? "border-l border-gray-200 ml-8 mb-3" : ""}`}>
                     {children?.map((child, i) => {
                        // Leaf node — { name, href }
                        if ("name" in child) {
                           return (
                              <Link key={i} href={child.href} onClick={onNavigate} className="block py-2 px-5 text-[13px]! text-gray-500 hover:text-gray-800 transition-colors">
                                 {child.name}
                              </Link>
                           );
                        }
                        // Nested AccordionItem
                        return <AccordionItem key={i} label={child.label} children={child.children as (LeafItem | NestedItem)[]} depth={depth + 1} onNavigate={onNavigate} />;
                     })}
                  </div>
               </div>
            </div>
         )}
      </div>
   );
}

const Header = ({ setIsSidebarOpen, setIsFavoriteOpen }: { setIsSidebarOpen: (isOpen: boolean) => void; setIsFavoriteOpen: (isOpen: boolean) => void }) => {
   const [isNavbar, setIsNavbar] = useState(false);
   const [isSidebar, setIsSidebar] = useState(false);
   // Image of the hovered category (null = default image)
   const [hoveredImage, setHoveredImage] = useState<string | null>(null);
   // Index of the top-level menu whose mega panel is currently shown
   const [activeIndex, setActiveIndex] = useState<number | null>(null);

   const { data: menuResponse, isLoading: menuLoading } = useGetPublicMenuHandler();

   // Menu API data -> navbar structure
   const menuData = useMemo<NavItem[]>(() => {
      return (menuResponse?.data ?? []).map((menu) => ({
         id: menu._id,
         label: { name: menu.label, href: getMenuHref(menu.type), type: menu.type },
         children:
            menu.displayType === "mega"
               ? menu.children.map((group) => ({
                    label: { name: group.label, href: "" },
                    children: (group.children ?? []).filter(Boolean).map((cat) => ({
                       name: cat.name,
                       href: cat.slug ? `/collection/${cat.slug}` : "#",
                       image: cat.image,
                    })),
                 }))
               : [],
      }));
   }, [menuResponse]);

   const activeMenu = activeIndex !== null ? menuData[activeIndex] : undefined;

   // All category images of the active menu, stacked so they can fade in and out in the nav image panel
   const navImages = useMemo<string[]>(() => {
      const images: string[] = [];
      activeMenu?.children.forEach((section) => {
         if (!("label" in section)) return;
         (section.children as (LeafItem | NestedItem)[]).forEach((leaf) => {
            if ("name" in leaf && leaf.image && !images.includes(leaf.image)) images.push(leaf.image);
         });
      });
      return images;
   }, [activeMenu]);

   // Closes both the mobile sidebar and the desktop mega panel (used on every link click)
   const closeSidebar = () => {
      setIsSidebar(false);
      setIsNavbar(false);
      setHoveredImage(null);
   };

   // Lock page scroll while the mobile sidebar or the desktop mega panel is open
   useEffect(() => {
      document.body.style.overflow = isNavbar || isSidebar ? "hidden" : "auto";

      return () => {
         document.body.style.overflow = "auto";
      };
   }, [isNavbar, isSidebar]);

   const totalCartItems = useCartStore((state) => state.items.length);
   const totalFavoriteItems = useFavoriteStore((state) => state.favorites.length);

   return (
      <>
         <header
            onMouseLeave={() => {
               setIsNavbar(false);
               setHoveredImage(null);
            }}
            className={`lg:px-10 px-5 h-17.5 flex z-60! items-center border-b justify-between border-b-gray-200 sticky top-0! w-full bg-white transition-all duration-300`}
         >
            <TextAlignJustify className="xl:hidden min-[500px]:w-auto w-[6vw] min-[500px]:hidden flex" onClick={() => setIsSidebar(true)} />
            <div className="flex items-center gap-10">
               <TextAlignJustify className="xl:hidden hidden min-[500px]:w-auto w-[6vw] min-[500px]:flex" onClick={() => setIsSidebar(true)} />
               <Link href={"/"} className="xl:flex hidden">
                  <Image src={"/Common/Logo.png"} width={200} height={200} alt="logo image here" className="lg:w-50 min-[500px]:w-48 w-[40vw] h-auto" />
               </Link>
               <ul className="items-center gap-6 xl:flex hidden">
                  {/* Placeholders while the menu loads, so the header doesn't jump */}
                  {menuLoading && menuData.length === 0 && [1, 2, 3].map((i) => <li key={i} className="h-3 w-16 rounded bg-gray-200 animate-pulse" />)}
                  {menuData.map((item, i) => (
                     <li
                        className="cursor-pointer text-textBlack"
                        onMouseEnter={() => {
                           // Only menus with a mega panel open it; plain links close it
                           setActiveIndex(i);
                           setHoveredImage(null);
                           setIsNavbar(item.children.length > 0);
                        }}
                        key={item.id}
                     >
                        <Link href={item.label.href} onClick={closeSidebar} className={`cursor-pointer ${NAV_LINK_COLORS[item.label.type] ?? ""}`}>
                           {item.label.name}
                        </Link>
                     </li>
                  ))}
               </ul>
            </div>
            <div className="flex items-center sm:gap-6 gap-3">
               <span className="lg:border-b border-0 border-[#B0B0B0]  pb-1 mt-1! min-[500px]:flex hidden cursor-pointer">
                  <input type="text" className="outline-none text-[14px] text-textBlack lg:flex hidden" placeholder="Search" />
                  <Image src={"/Icons/SearchIcon.svg"} width={16} height={16} alt="profile icon" className="lg:w-4 sm:w-4.5 w-[3.2vw]" />
               </span>
               <span className="flex items-center gap-1.5 cursor-pointer" onClick={() => setIsFavoriteOpen(true)}>
                  <Image src={"/Icons/HeartIcon.svg"} width={20} height={20} alt="profile icon" className="sm:w-5 w-[3.2vw] min-w-4" />
                  {totalFavoriteItems || 0}
               </span>
               <span className="flex items-center gap-1.5 cursor-pointer" onClick={() => setIsSidebarOpen(true)}>
                  <Image src={"/Icons/BagIcon.svg"} width={20} height={20} alt="profile icon" className="sm:w-5 w-[3.2vw] min-w-4" />
                  {totalCartItems || 0}
               </span>
            </div>
            {/*
               Below xl: fixed to the viewport (top-0, full height) so it never depends on the top bar or scroll position.
               At xl and above: absolute panel under the header (desktop mega menu).
            */}
            <nav
               onMouseEnter={() => setIsNavbar(true)}
               className={`bg-white flex gap-10 transition-all duration-300 fixed xl:absolute top-0 left-0 w-full sm:w-[50vw] md:w-90 max-xl:h-dvh max-xl:overflow-y-auto xl:h-120 xl:w-full xl:top-17.5 xl:left-0 xl:px-10! xl:py-10 ${isSidebar ? "max-xl:translate-x-0" : "max-xl:-translate-x-[120%]"} ${isNavbar ? "xl:opacity-100" : "xl:opacity-0 xl:pointer-events-none"}`}
            >
               <div className=" flex gap-10 w-full max-xl:flex-col">
                  {/* Mobile sidebar header — stays visible while the menu scrolls */}
                  <div className="border-b border-gray-200 xl:hidden py-6 sticky top-0 bg-white z-10">
                     <div className="flex items-center px-4 justify-between">
                        <h3>Sidebar</h3>
                        <X className="text-textBlack cursor-pointer" size={24} onClick={closeSidebar} />
                     </div>
                  </div>
                  <Image src={"/Common/Logo.png"} width={200} height={200} alt="logo image here" className="lg:w-50 min-[500px]:w-48 w-[40vw] h-auto opacity-0 xl:flex hidden " />
                  {/* Desktop nav — dynamic from the menu API (only the hovered menu's sections) */}
                  <div className="xl:justify-between w-full max-lg:px-5 xl:flex hidden">
                     <div className="flex gap-16">
                        {activeMenu?.children.map((section, j) => {
                           if (!("label" in section)) return null;

                           const sectionHasChildren = section.children && section.children.length > 0;

                           return (
                              <div key={j} className="flex flex-col gap-3">
                                 <span className="fontInterSemiBold text-headingColor text-sm font-semibold">{section.label.name}</span>

                                 {sectionHasChildren && (
                                    <ul className="flex flex-col gap-2" onMouseLeave={() => setHoveredImage(null)}>
                                       {section.children.map((child, k) => {
                                          if (!("name" in child)) return null;
                                          return (
                                             <li key={k}>
                                                <Link onMouseEnter={() => setHoveredImage(child.image || null)} onFocus={() => setHoveredImage(child.image || null)} onClick={closeSidebar} href={child.href} className="text-sm text-gray-500 hover:text-black hover:underline transition-colors">
                                                   {child.name}
                                                </Link>
                                             </li>
                                          );
                                       })}
                                    </ul>
                                 )}
                              </div>
                           );
                        })}
                     </div>

                     {/* Image panel — the hovered category's image fades in */}
                     <div className="relative lg:w-72 min-[500px]:w-52 w-[40vw] h-full xl:block hidden overflow-hidden">
                        <Image unoptimized src={DEFAULT_NAV_IMAGE} fill alt="Default navbar image" className={`object-cover transition-opacity duration-500 ${hoveredImage ? "opacity-0" : "opacity-100"}`} />
                        {navImages.map((img) => (
                           <Image unoptimized key={img} src={img} fill alt="Category image" className={`object-cover transition-opacity duration-500 ${hoveredImage === img ? "opacity-100" : "opacity-0"}`} />
                        ))}
                     </div>
                  </div>

                  <div className="xl:hidden pb-10">
                     <div className="w-full">
                        {menuData.map((item) => (
                           <AccordionItem
                              key={item.id}
                              label={item.label} // { name: "Shop", href: "..." }
                              children={item.children} // nested array
                              depth={0}
                              onNavigate={closeSidebar}
                           />
                        ))}
                     </div>
                  </div>
               </div>
            </nav>
         </header>
         <div className={`bg-black/10 ${!isNavbar ? "h-0 w-0 " : "h-screen w-screen z-50"}  transition-all duration-75  fixed top-0 left-0 max-xl:hidden`} />
         <div className={`bg-black/10 ${!isSidebar ? "h-screen w-screen opacity-0 pointer-events-none" : "h-screen w-screen z-50"} transition-all duration-300  fixed top-0 left-0 xl:hidden`} onClick={closeSidebar} />
      </>
   );
};

export default Header;
