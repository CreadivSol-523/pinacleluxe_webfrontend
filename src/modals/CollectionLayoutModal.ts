import { useNotification } from "@/context/NotificationContext";
import { useDeleteCollectionLayoutMutation, useGetCollectionLayoutsQuery, useResolveCollectionLayoutQuery, useSaveCollectionLayoutMutation } from "@/redux/CollectionLayout/CollectionLayoutSlice";
import { CollectionLayoutPayload, IMAGE_POSITIONS, LayoutKind } from "@/Types/CollectionLayout/CollectionLayout";

// ADMIN: saari saved layouts
export const useGetCollectionLayoutsHandler = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetCollectionLayoutsQuery();

    return {
        data,
        isLoading: isLoading || isFetching,
        isError,
        error,
        refetch,
    } as const;
};

// PUBLIC: collection page. enabled=false par call nahi jati (menu load hone tak)
export const useResolveCollectionLayoutHandler = ({ category, type, enabled = true }: { category?: string; type?: string; enabled?: boolean }) => {
    const { data, isLoading, isFetching, isError, error } = useResolveCollectionLayoutQuery({ category, type }, { skip: !enabled });

    return {
        layout: data?.data ?? null, // null = frontend ka default layout
        isLoading: isLoading || isFetching,
        isError,
        error,
    } as const;
};

export const useSaveCollectionLayoutHandler = () => {
    const [SaveCollectionLayout, { isLoading }] = useSaveCollectionLayoutMutation();
    const { show } = useNotification();

    const handleSaveCollectionLayout = async ({ kind, key, form, silent = false }: { kind: LayoutKind; key: string; form: CollectionLayoutPayload; silent?: boolean }): Promise<{ success: boolean; data?: unknown }> => {
        try {
            if (!kind || !key) {
                show({ type: "banner", variant: "error", message: "Page is required." });
                return { success: false };
            }

            if (form.sections) {
                if (form.sections.some((s) => !Number.isFinite(Number(s.count)) || Number(s.count) < 0)) {
                    show({ type: "banner", variant: "error", message: "Section count must be 0 or more." });
                    return { success: false };
                }

                if (form.sections.some((s) => s.image && s.imagePosition && !IMAGE_POSITIONS.includes(s.imagePosition))) {
                    show({ type: "banner", variant: "error", message: "Invalid image position." });
                    return { success: false };
                }

                const total = form.sections.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
                if (total === 0) {
                    show({ type: "banner", variant: "error", message: "Add at least 1 product to the layout." });
                    return { success: false };
                }
            }

            const res = await SaveCollectionLayout({ kind, key, data: form });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: (res.error as any)?.data?.message || "Layout is Not Saved! Please try again.",
                });
                return { success: false };
            }

            if (!silent) {
                show({ type: "banner", variant: "success", message: "Layout saved successfully." });
            }
            return { success: true, data: res.data };
        } catch (error) {
            show({ type: "banner", variant: "error", message: "Layout is Not Saved! Please try again." });
            return { success: false };
        }
    };

    return { handleSaveCollectionLayout, isLoading };
};

export const useDeleteCollectionLayoutHandler = () => {
    const [DeleteCollectionLayout, { isLoading }] = useDeleteCollectionLayoutMutation();
    const { show } = useNotification();

    const handleDeleteCollectionLayout = async ({ kind, key }: { kind: LayoutKind; key: string }): Promise<{ success: boolean }> => {
        try {
            const res = await DeleteCollectionLayout({ kind, key });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: (res.error as any)?.data?.message || "Layout is Not Reset! Please try again.",
                });
                return { success: false };
            }

            show({ type: "banner", variant: "success", message: "Layout reset to default." });
            return { success: true };
        } catch (error) {
            show({ type: "banner", variant: "error", message: "Layout is Not Reset! Please try again." });
            return { success: false };
        }
    };

    return { handleDeleteCollectionLayout, isLoading };
};