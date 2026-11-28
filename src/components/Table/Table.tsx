"use client";

import dynamic from "next/dynamic";
import React, { useState, useEffect, ReactNode, Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Edit, Eye, RefreshCcw, Search, Trash } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import UIButton from "../Button/Button";
import Field from "../InputField/Field";

interface TableProps<T> {
   tableName?: string;
   data: T[];
   columns: any[];
   onRowClick?: (item: T) => void;
   onViewClick?: (item: T) => void;
   onEditClick?: (item: T) => void;
   deleteFunctions?: (item: T) => void;
   keyField?: string;
   selectKey?: string;
   statusField?: string;
   statusStyles?: Record<string, string>;
   defaultStatusStyles?: {
      active: string;
      inactive: string;
      delivered: string;
      picking_up: string;
      on_way: string;
   };
   href?: string;
   actions?: boolean;
   eye?: boolean;
   edit?: boolean;
   trash?: boolean;
   isLoading?: boolean;
   setId?: (id: string) => void;
   setSelectedRowData?: (data: any) => void;
   maxTextLength?: number;
   tableStyle?: React.CSSProperties;
   theadStyle?: React.CSSProperties;
   trStyle?: React.CSSProperties;
   tbodyStyle?: React.CSSProperties;
   isSelect?: boolean;
   currentPage?: number;
   setCurrentPage: (page: number) => void;
   setStatusFilter?: (key: string, value: string | number) => void;
   pageLimit?: number;
   dataLength?: number;
   IsModalOpen?: boolean;
   HandleChangeModal?: Dispatch<SetStateAction<boolean>>;
   Modal?: ReactNode;
   isModal?: boolean;
   ModalName?: string;
   BtnName?: string;
   isBtn?: boolean;
   BtnClick?: () => void;
   tableWidth?: string;
   onSearchChange?: (key: string, value: string) => void;
   numberOfPages?: number;
   loadingLength?: number;
   CustomSearchField?: ReactNode;
   tableIDs?: React.Dispatch<React.SetStateAction<string[]>>;
   /**
    * Optional: agar di gayi to lg se chhoti screens pe table ki jagah cards dikhte hain.
    * Sirf card ka content do — checkbox aur action icons Table khud lagata hai.
    * Na do to table har screen pe (horizontal scroll ke sath) dikhega — purane pages pe koi change nahi.
    */
   mobileCardContent?: (item: T) => ReactNode;
}

const shimmerLight = {
   backgroundImage: "linear-gradient(90deg, #e0e0e0 25%, #f5f5f5 50%, #e0e0e0 75%)",
   backgroundSize: "200% 100%",
   backgroundRepeat: "no-repeat",
   animation: "shimmer 1.5s infinite",
   borderRadius: "4px",
};

const Table = <T extends Record<string, any>>({
   tableName,
   data,
   columns,
   onRowClick,
   onViewClick,
   onEditClick,
   keyField = "id",
   selectKey,
   statusField,
   href,
   actions = true,
   eye = true,
   edit = true,
   trash = true,
   isLoading = false,
   setId = () => {},
   setSelectedRowData = () => {},
   maxTextLength = 20,
   deleteFunctions = () => {},
   tableStyle,
   theadStyle,
   trStyle,
   tbodyStyle,
   isSelect,
   currentPage = 1,
   setCurrentPage,
   pageLimit = 10,
   dataLength = 10,
   setStatusFilter,
   BtnName,
   isBtn,
   BtnClick,
   tableWidth,
   numberOfPages,
   loadingLength = 4,
   tableIDs,
   mobileCardContent,
}: TableProps<T>) => {
   const skeletonStyle = {
      height: "20px",
      width: "100%",
      ...shimmerLight,
   };

   const smallSkeletonStyle = {
      height: "20px",
      width: "20px",
      ...shimmerLight,
   };

   const [isOpenDropdown, setIsOpenDropDown] = useState<boolean>(false);
   const [tableIds, setTableIds] = useState<string[]>([]);
   const [filterObject, setFilterObject] = useState({});
   const [filteredData, setFilteredData] = useState<T[]>([]);
   const router = useRouter();

   const pageRangeDisplayed = 5;
   const rowsPerPage = pageLimit || 2;

   const truncateText = (text: string, maxLength: number) => {
      if (!text) return "-";
      if (text?.length > maxLength) {
         return text?.substring(0, maxLength) + "...";
      }
      return text;
   };

   // numberOfPages (agar diya ho) seedha total pages hai, warna dataLength se calculate hota hai
   const totalPages = Math.max(1, numberOfPages ? Math.ceil(numberOfPages) : Math.ceil(dataLength / rowsPerPage));

   const handlePageChange = (pageNumber: number) => {
      setCurrentPage(pageNumber);
   };

   const currentData = filteredData;

   const getRowId = (item: T): string => (selectKey ? item[selectKey] : item?._id);

   const allSelected = currentData?.length > 0 && currentData.every((item) => tableIds.includes(getRowId(item)));

   const handleViewClick = (id: string) => {
      if (href) {
         router.push(`${href}/${id}`);
      }
   };

   // ── Row action handlers (table + cards dono share karte hain) ──
   const handleView = (item: T) => {
      if (onViewClick) {
         onViewClick(item);
      } else {
         handleViewClick(item[keyField]);
      }
      setSelectedRowData(item);
   };

   const handleEdit = (item: T) => {
      if (onEditClick) {
         onEditClick(item);
      }
      setSelectedRowData(item);
   };

   const handleDelete = (item: T) => {
      setId(item[keyField]);
      deleteFunctions(item);
   };

   const handleRowClick = (item: T) => {
      if (onRowClick) {
         onRowClick(item);
      }
      setId(item[keyField]);
   };

   const getAllIds = () => {
      const IdsArr = filteredData.map((item) => getRowId(item));

      setTableIds((prevIds) => {
         const allExist = IdsArr.every((id) => prevIds.includes(id));

         let updatedIds: string[];

         if (allExist) {
            updatedIds = prevIds.filter((id) => !IdsArr.includes(id));
         } else {
            updatedIds = [...new Set([...prevIds, ...IdsArr])];
         }

         tableIDs?.(updatedIds);

         return updatedIds;
      });
   };

   const getSingleIds = (id: string) => {
      setTableIds((prevIds) => {
         let updatedIds: string[];

         if (prevIds.includes(id)) {
            updatedIds = prevIds.filter((itemId) => itemId !== id);
         } else {
            updatedIds = [...prevIds, id];
         }

         tableIDs?.(updatedIds);

         return updatedIds;
      });
   };

   const generatePageNumbers = () => {
      let startPage = Math.max(currentPage - Math.floor(pageRangeDisplayed / 2), 1);
      let endPage = startPage + pageRangeDisplayed - 1;

      if (endPage > totalPages) {
         endPage = totalPages;
         startPage = Math.max(endPage - pageRangeDisplayed + 1, 1);
      }

      const pages = [];
      for (let i = startPage; i <= endPage; i++) {
         pages.push(i);
      }

      return pages;
   };

   const getFilterObjects = columns.filter((item) => "select" in item || "search" in item);

   const HandleFilterChange = (key: string, value: string | number) => {
      setFilterObject((prev) => ({ ...prev, [key]: value }));
      setStatusFilter?.(key, value);
      setCurrentPage(1);
   };

   useEffect(() => {
      if (setStatusFilter !== undefined) {
         return setFilteredData(data);
      }

      const result = data?.filter((item) =>
         Object.entries(filterObject).every(([key, value]) => {
            const itemValue = item[key];

            if (typeof itemValue === "string") {
               return itemValue.toLowerCase().includes(String(value).toLowerCase());
            }

            if (typeof itemValue === "number") {
               return itemValue.toString().includes(String(value));
            }

            return false;
         }),
      );
      setFilteredData(result);
   }, [data, filterObject]);

   const hasCards = !!mobileCardContent;
   const showActions = actions && (eye || edit || trash);

   return (
      <div className="overflow-x-auto pb-3 rounded-sm flex flex-col bg-transparent dark:bg-cardBG w-full" style={{ maxWidth: "100%" }}>
         {/* ── Header ── */}
         <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b! border-[#B8975A]/10!">
            {tableName && <p className="tracking-[0.12em] text-headingColor font-medium uppercase text-[13px] sm:text-base">{tableName}</p>}
            <div className="flex flex-wrap gap-2 items-center">
               {Object.values(filterObject)?.length != 0 && <RefreshCcw onClick={() => setFilterObject({})} className="sm:ml-10 cursor-pointer active:rotate-90 transition-all duration-300" />}

               <div className="h-full flex gap-2">
                  {getFilterObjects?.map(
                     (item) =>
                        "search" in item && (
                           <Field
                              type={item?.type}
                              key={item?.mapKey || item?.key}
                              name={item?.name}
                              onChange={(e: any) => (item?.onSearchChange ? item?.onSearchChange(item?.name, e.target.value) : HandleFilterChange(item?.key, e.target.value))}
                              placeHolder={`Search ${item?.header}`}
                              isIcon
                              icon={<Search className="dark:text-secondaryTextColor text-secondaryTextColor mr-2 w-5 h-5" />}
                              className="outline-none md:flex hidden h-full"
                              inputCustomClass="outline-none"
                           />
                        ),
                  )}
               </div>

               <div className="md:flex hidden gap-2">
                  {getFilterObjects?.map(
                     (item) =>
                        "select" in item && (
                           <DropdownMenu onOpenChange={(e) => setIsOpenDropDown(e)} key={item?.mapKey || item?.key}>
                              <DropdownMenuTrigger asChild>
                                 <Button variant="outline" size="lg" className="ml-auto  border border-textColorLight dark:border-textColorDark">
                                    {isOpenDropdown ? <ChevronDown /> : <ChevronUp />}
                                 </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                 {item?.select?.map((subItem: string | number) => (
                                    <DropdownMenuItem key={subItem} onClick={() => HandleFilterChange(item?.key, subItem)}>
                                       {subItem}
                                    </DropdownMenuItem>
                                 ))}
                              </DropdownMenuContent>
                           </DropdownMenu>
                        ),
                  )}
               </div>
               <div className="flex gap-2 items-center">{isBtn && <UIButton name={BtnName || "Add Name"} onClick={BtnClick} />}</div>
            </div>
         </div>

         <div className="w-full">
            {/* ═════════ Card view (< lg) — sirf jab mobileCardContent diya ho ═════════ */}
            {hasCards && (
               <div className="lg:hidden px-3 sm:px-4 pt-3 flex flex-col gap-3">
                  {/* Select all */}
                  {isSelect && !isLoading && currentData?.length > 0 && (
                     <label className="flex items-center gap-2 text-[12px] text-[#5E5F60] px-1 cursor-pointer select-none w-fit">
                        <input type="checkbox" className="accent-primary w-4 h-4" checked={allSelected} onChange={() => getAllIds()} />
                        Select all
                        {tableIds.length > 0 && <span className="text-headingColor">({tableIds.length} selected)</span>}
                     </label>
                  )}

                  {isLoading ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {Array.from({ length: Math.min(loadingLength, 4) }).map((_, index) => (
                           <div key={index} className="rounded-xl border border-[#B8975A]/15 p-3 flex gap-3">
                              <div style={{ ...skeletonStyle, width: 64, height: 64, flexShrink: 0 }} />
                              <div className="flex-1 flex flex-col gap-2 justify-center">
                                 <div style={{ ...skeletonStyle, height: "14px" }} />
                                 <div style={{ ...skeletonStyle, height: "14px", width: "60%" }} />
                                 <div style={{ ...skeletonStyle, height: "14px", width: "40%" }} />
                              </div>
                           </div>
                        ))}
                     </div>
                  ) : currentData?.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentData.map((item, index) => (
                           <div key={keyField ? item[keyField] : index} className="rounded-xl border border-[#B8975A]/15 bg-transparent p-3 flex flex-col min-w-0">
                              <div className="flex gap-3 min-w-0">
                                 {isSelect && <input type="checkbox" className="accent-primary w-4 h-4 mt-1 shrink-0" checked={tableIds.includes(getRowId(item))} onChange={() => getSingleIds(getRowId(item))} aria-label="Select row" />}
                                 <div className={`flex-1 min-w-0 ${onRowClick ? "cursor-pointer" : ""}`} onClick={() => handleRowClick(item)}>
                                    {mobileCardContent!(item)}
                                 </div>
                              </div>

                              {showActions && (
                                 <div className="flex items-center justify-end gap-1 pt-2 mt-3 border-t border-[#B8975A]/10">
                                    {eye && (
                                       <button type="button" aria-label="View" onClick={() => handleView(item)} className="p-2 rounded-lg hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer">
                                          <Eye className="w-5 h-5 text-textBlack" />
                                       </button>
                                    )}
                                    {edit && (
                                       <button type="button" aria-label="Edit" onClick={() => handleEdit(item)} className="p-2 rounded-lg hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer">
                                          <Edit className="w-5 h-5 text-textBlack" />
                                       </button>
                                    )}
                                    {trash && (
                                       <button type="button" aria-label="Delete" onClick={() => handleDelete(item)} className="p-2 rounded-lg hover:bg-red-50 active:bg-red-100 transition-colors cursor-pointer">
                                          <Trash className="w-5 h-5 text-textBlack" />
                                       </button>
                                    )}
                                 </div>
                              )}
                           </div>
                        ))}
                     </div>
                  ) : (
                     <p className="py-8 text-sm font-normal text-center text-gray-500">No Data Found</p>
                  )}
               </div>
            )}

            {/* ═════════ Table view ═════════ */}
            <div className={`${hasCards ? "hidden lg:block" : "block"} w-full overflow-auto max-h-[60vh]`}>
               <table
                  cellPadding="10"
                  className={tableWidth ? tableWidth : "w-full min-w-200"}
                  style={{
                     ...tableStyle,
                     borderCollapse: "separate",
                     borderSpacing: "0 0rem",
                  }}
               >
                  <thead className=" dark:bg-cardBG sticky top-0 border-t! border-[#B8975A]/8! bg-staticSecondaryBG" style={{ ...theadStyle, zIndex: 10 }}>
                     <tr style={{ ...trStyle }} className="text-start text-[#5E5F60] text-xs border-t! border-gray-200!">
                        {!isLoading && isSelect && (
                           <th className="w-10 pl-5 pr-2 py-3 text-start font-medium">
                              <input type="checkbox" className="accent-primary" checked={allSelected} onChange={() => getAllIds()} aria-label="Select all rows" />
                           </th>
                        )}
                        {columns.map((column) => (
                           <th key={column?.mapKey || column?.key} className={`py-3 uppercase text-[10px] text-[#5E5F60]! text-start px-5 font-medium! tracking-widest whitespace-nowrap ${column.className || ""}`}>
                              {column.header}
                           </th>
                        ))}
                        {actions && <th className="py-3 px-5 uppercase text-[10px] text-[#5E5F60]! text-center font-medium! tracking-widest whitespace-nowrap">Action</th>}
                     </tr>
                  </thead>
                  <tbody className="bg-transparent dark:bg-cardBG" style={{ ...tbodyStyle }}>
                     {isLoading ? (
                        Array.from({ length: loadingLength }).map((_, index) => (
                           <tr key={index} className="hover:bg-gray-100 dark:hover:bg-layoutDarkBG cursor-pointer shadow" style={{ marginBottom: "0.5rem" }}>
                              {columns.map((_, i) => (
                                 <td key={i} className="py-4 text-sm font-normal text-center" style={{ padding: "0.75rem" }}>
                                    <div className="py-5">
                                       <div style={skeletonStyle}></div>
                                    </div>
                                 </td>
                              ))}
                              {actions && (
                                 <td className="py-5 text-sm font-normal text-center" style={{ padding: "0.75rem" }}>
                                    <div className="flex justify-center gap-4 py-5">
                                       <div style={smallSkeletonStyle}></div>
                                       <div style={smallSkeletonStyle}></div>
                                       <div style={smallSkeletonStyle}></div>
                                    </div>
                                 </td>
                              )}
                           </tr>
                        ))
                     ) : currentData?.length > 0 ? (
                        currentData.map((item, index) => (
                           <tr key={keyField ? item[keyField] : index} className={`border-b! border-[#B8975A]/8! h-auto ${onRowClick && "hover:bg-[#F5F0E8]! hover:cursor-pointer"}`} style={{ ...trStyle }} onClick={() => handleRowClick(item)}>
                              {isSelect && (
                                 <td className="py-4 font-normal text-[12px] text-textBlack text-start border-t w-10 border-[#B8975A]/8! pl-5 pr-2" onClick={(e) => e.stopPropagation()}>
                                    <input type="checkbox" className="accent-primary" checked={tableIds?.includes(getRowId(item))} onChange={() => getSingleIds(getRowId(item))} aria-label="Select row" />
                                 </td>
                              )}

                              {columns.map((column) => {
                                 if (column.key === statusField && statusField) {
                                    const status = item[statusField];
                                    return (
                                       <td key={column?.mapKey || column?.key} className="py-4 text-[12px]! font-medium text-textBlack text-start px-5 border-t border-[#B8975A]/8!">
                                          <span className={`inline-block rounded-sm text-sm!`}>{truncateText(status, maxTextLength)}</span>
                                       </td>
                                    );
                                 }

                                 if (column.render) {
                                    return (
                                       <td key={column?.mapKey || column?.key} className={`py-4 font-medium text-[12px]! text-textBlack text-start px-5 border-t border-[#B8975A]/8! ${column.className || ""}`}>
                                          {column.render(item[column.key], item)}
                                       </td>
                                    );
                                 }

                                 return (
                                    <td key={column?.mapKey || column?.key} className={`py-4 text-[12px]! font-medium text-textBlack text-start px-5 border-t border-[#B8975A]/8! ${column.className || ""}`}>
                                       {truncateText(item[column.key], maxTextLength)}
                                    </td>
                                 );
                              })}
                              {actions && (
                                 <td className="py-4 px-4 text-sm! font-normal text-right border-t border-[#B8975A]/8! whitespace-nowrap">
                                    <div className="flex gap-1 items-center justify-center">
                                       {eye && (
                                          <button
                                             type="button"
                                             aria-label="View"
                                             onClick={(e) => {
                                                e.stopPropagation();
                                                handleView(item);
                                             }}
                                             className="p-1.5 rounded-md hover:bg-black/5 transition-colors cursor-pointer"
                                          >
                                             <Eye className="w-5 h-5 text-textBlack" />
                                          </button>
                                       )}
                                       {edit && (
                                          <button
                                             type="button"
                                             aria-label="Edit"
                                             onClick={(e) => {
                                                e.stopPropagation();
                                                handleEdit(item);
                                             }}
                                             className="p-1.5 rounded-md hover:bg-black/5 transition-colors cursor-pointer"
                                          >
                                             <Edit className="w-5 h-5 text-textBlack" />
                                          </button>
                                       )}
                                       {trash && (
                                          <button
                                             type="button"
                                             aria-label="Delete"
                                             onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(item);
                                             }}
                                             className="p-1.5 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                                          >
                                             <Trash className="w-5 h-5 text-textBlack" />
                                          </button>
                                       )}
                                    </div>
                                 </td>
                              )}
                           </tr>
                        ))
                     ) : (
                        <tr>
                           <td colSpan={columns.length + 2} className="py-4 px-2 text-sm! font-normal text-center text-gray-500 md:px-4" style={{ padding: "1.5rem 0.75rem" }}>
                              No Data Found
                           </td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>

            {/* ── Pagination ── */}
            <div className="flex flex-col-reverse sm:flex-row-reverse items-center sm:items-end justify-between gap-2 px-4 sm:px-8 w-full">
               <div className="mt-4 flex gap-2 items-end justify-end max-w-full">
                  <div className="flex items-center px-2 sm:px-4 border border-headingLight/70 rounded-sm text-[13px] sm:text-sm">
                     <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1} className="py-2 pr-2 sm:pr-4 cursor-pointer text-textBlack disabled:opacity-40 disabled:cursor-not-allowed">
                        Previous
                     </button>

                     {generatePageNumbers().map((page) => (
                        <button key={page} onClick={() => handlePageChange(page)} className={`w-7 sm:w-8 py-1.5 border cursor-pointer ${currentPage === page ? "bg-[#1a40ff] border-[#1a40ff] text-white " : "border-headingLight/70"}`}>
                           {page}
                        </button>
                     ))}

                     <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages} className="py-2 pl-2 sm:pl-4 cursor-pointer text-textBlack disabled:opacity-40 disabled:cursor-not-allowed">
                        Next
                     </button>
                  </div>
               </div>
               <div className="text-textBlack! text-[13px] sm:text-sm sm:mb-2">
                  <span>Total Page : {totalPages}</span>
               </div>
            </div>
         </div>
      </div>
   );
};

export default dynamic(() => Promise.resolve(Table), { ssr: false });
