import { CollectionLayout, CollectionLayoutPayload, LayoutKind } from "@/Types/CollectionLayout/CollectionLayout";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const CollectionLayoutSlice = createApi({
    reducerPath: "CollectionLayoutSlice",
    baseQuery: fetchBaseQuery({ baseUrl: process.env.NEXT_PUBLIC_PORT }),
    tagTypes: ["GetCollectionLayout", "SaveCollectionLayout", "DeleteCollectionLayout"],
    endpoints: (builder) => ({
        // ADMIN: saari saved layouts
        getCollectionLayouts: builder.query<{ success: boolean; data: CollectionLayout[] }, void>({
            query: () => ({
                url: `/api/collectionLayout/`,
                method: "GET",
            }),
            providesTags: ["GetCollectionLayout", "SaveCollectionLayout", "DeleteCollectionLayout"],
        }),

        // PUBLIC: collection page ke liye (category ho to category, warna type)
        resolveCollectionLayout: builder.query<{ success: boolean; data: CollectionLayout | null }, { category?: string; type?: string }>({
            query: ({ category, type }) => {
                const params = new URLSearchParams();
                if (category) params.set("category", category);
                if (type) params.set("type", type);
                const qs = params.toString();
                return {
                    url: `/api/collectionLayout/resolve${qs ? `?${qs}` : ""}`,
                    method: "GET",
                };
            },
            providesTags: ["GetCollectionLayout", "SaveCollectionLayout", "DeleteCollectionLayout"],
        }),

        // ADMIN: create + update (upsert)
        saveCollectionLayout: builder.mutation<{ success: boolean; message: string; data: CollectionLayout }, { kind: LayoutKind; key: string; data: CollectionLayoutPayload }>({
            query: ({ kind, key, data }) => ({
                url: `/api/collectionLayout/${kind}/${encodeURIComponent(key)}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["SaveCollectionLayout"],
        }),

        // ADMIN: reset (default par wapas)
        deleteCollectionLayout: builder.mutation<{ success: boolean; message: string }, { kind: LayoutKind; key: string }>({
            query: ({ kind, key }) => ({
                url: `/api/collectionLayout/${kind}/${encodeURIComponent(key)}`,
                method: "DELETE",
            }),
            invalidatesTags: ["DeleteCollectionLayout"],
        }),
    }),
});

export const { useGetCollectionLayoutsQuery, useResolveCollectionLayoutQuery, useSaveCollectionLayoutMutation, useDeleteCollectionLayoutMutation } = CollectionLayoutSlice;

export default CollectionLayoutSlice;