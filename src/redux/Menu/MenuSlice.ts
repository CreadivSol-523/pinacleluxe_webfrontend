// redux/Menu/MenuSlice.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Menu, MenuOrderItem, MenuPayload } from "../../Types/Menu/menu.type";

export interface MenuListResponse {
    success: boolean;
    data: Menu[];
}

export interface MenuResponse {
    success: boolean;
    data: Menu;
}

export interface MenuTypeItem {
    label: string;
    type: string;
}

export interface MenuTypesResponse {
    success: boolean;
    data: MenuTypeItem[];
}

const MenuSlice = createApi({
    reducerPath: "MenuSlice",
    baseQuery: fetchBaseQuery({ baseUrl: process.env.NEXT_PUBLIC_PORT }),
    tagTypes: ["GetMenu", "CreateMenu", "UpdateMenu", "DeleteMenu", "ReorderMenu"],
    endpoints: (builder) => ({
        // Admin list: active + inactive sab, categories populated
        getMenu: builder.query<MenuListResponse, void>({
            query: () => ({
                url: `/api/menus/admin`,
                method: "GET",
            }),
            providesTags: ["GetMenu", "CreateMenu", "UpdateMenu", "DeleteMenu", "ReorderMenu"],
        }),

        getPublicMenu: builder.query<MenuListResponse, void>({
            query: () => ({
                url: `/api/menus`,
                method: "GET",
            }),
            providesTags: ["GetMenu", "CreateMenu", "UpdateMenu", "DeleteMenu", "ReorderMenu"],
        }),

        // All menu types as { label, type }. Pass { activeOnly: true } for active menus only
        getMenuTypes: builder.query<MenuTypesResponse, { activeOnly?: boolean } | void>({
            query: (args) => ({
                url: `/api/menus/types`,
                method: "GET",
                params: args?.activeOnly ? { active: true } : undefined,
            }),
            providesTags: ["GetMenu", "CreateMenu", "UpdateMenu", "DeleteMenu", "ReorderMenu"],
        }),

        createMenu: builder.mutation<MenuResponse, { data: MenuPayload }>({
            query: ({ data }) => ({
                url: `/api/menus`,
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["CreateMenu"],
        }),

        // Partial update bhi chalta hai (e.g. sirf isActive)
        updateMenu: builder.mutation<MenuResponse, { data: Partial<MenuPayload>; id: string }>({
            query: ({ data, id }) => ({
                url: `/api/menus/${id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["UpdateMenu"],
        }),

        deleteMenu: builder.mutation<{ success: boolean; message: string }, { id: string }>({
            query: ({ id }) => ({
                url: `/api/menus/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["DeleteMenu"],
        }),

        // Arrows click pe list foran badalti hai (optimistic), fail hone pe wapas purani ho jati hai
        reorderMenu: builder.mutation<{ success: boolean; message: string }, { items: MenuOrderItem[] }>({
            query: ({ items }) => ({
                url: `/api/menus/reorder`,
                method: "PATCH",
                body: { items },
            }),
            async onQueryStarted({ items }, { dispatch, queryFulfilled }) {
                const patch = dispatch(
                    MenuSlice.util.updateQueryData("getMenu", undefined, (draft) => {
                        const orderMap = new Map(items.map((i) => [i.id, i.order]));
                        draft.data.forEach((m) => {
                            const order = orderMap.get(m._id);
                            if (order !== undefined) m.order = order;
                        });
                        draft.data.sort((a, b) => a.order - b.order);
                    }),
                );

                try {
                    await queryFulfilled;
                } catch {
                    patch.undo();
                }
            },
            invalidatesTags: ["ReorderMenu"],
        }),
    }),
});

export const { useGetMenuQuery, useCreateMenuMutation, useUpdateMenuMutation, useDeleteMenuMutation, useReorderMenuMutation, useGetMenuTypesQuery, useGetPublicMenuQuery } = MenuSlice;

export default MenuSlice;