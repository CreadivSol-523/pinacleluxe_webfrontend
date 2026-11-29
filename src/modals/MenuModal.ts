// hooks/useGetMenuHandler.ts
import { useNotification } from "@/context/NotificationContext";
import { useCreateMenuMutation, useDeleteMenuMutation, useGetMenuQuery, useGetMenuTypesQuery, useGetPublicMenuQuery, useReorderMenuMutation, useUpdateMenuMutation } from "@/redux/Menu/MenuSlice";
import { MenuOrderItem, MenuPayload } from "../Types/Menu/menu.type";

// Backend ka message (e.g. "Slug already exists") dikhane ke liye
const getErrorMessage = (error: unknown, fallback: string) => (error as { data?: { message?: string } })?.data?.message || fallback;

export const useGetMenuHandler = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetMenuQuery();

    return {
        data,
        isLoading: isLoading || isFetching,
        isError,
        error,
        refetch,
    } as const;
};

// All menu types as { label, type }, e.g. for the product form or collection page filters
export const useGetMenuTypesHandler = ({ activeOnly = false }: { activeOnly?: boolean } = {}) => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetMenuTypesQuery(activeOnly ? { activeOnly } : undefined);

    return {
        data,
        isLoading: isLoading || isFetching,
        isError,
        error,
        refetch,
    } as const;
};

export const useGetPublicMenuHandler = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetPublicMenuQuery();

    return {
        data,
        isLoading: isLoading || isFetching,
        isError,
        error,
        refetch,
    } as const;
};

export const useCreateMenuHandler = () => {
    const [CreateMenu, { isLoading }] = useCreateMenuMutation();
    const { show } = useNotification();

    const handleCreateMenu = async ({
        form,
    }: {
        form: MenuPayload;
    }): Promise<{
        success: boolean;
        data?: unknown;
    }> => {
        try {
            const { label, type, slug, displayType } = form;

            const isEmpty = [label, type, slug, displayType].some((v) => v === "" || v === null || v === undefined);

            if (isEmpty) {
                show({
                    type: "banner",
                    variant: "error",
                    message: "All fields are required.",
                });
                return { success: false };
            }

            const res = await CreateMenu({ data: form });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: getErrorMessage(res.error, "Menu is Not Created! Please try again."),
                });
                return { success: false };
            }

            show({
                type: "banner",
                variant: "success",
                message: "Menu created successfully.",
            });

            return { success: true, data: res.data };
        } catch (error) {
            show({
                type: "banner",
                variant: "error",
                message: "Menu is Not Created! Please try again.",
            });
            return { success: false };
        }
    };

    return { handleCreateMenu, isLoading };
};

export const useUpdateMenuHandler = () => {
    const [UpdateMenu, { isLoading }] = useUpdateMenuMutation();
    const { show } = useNotification();

    const handleUpdateMenu = async ({ form, id, partialFields = false }: { form: Partial<MenuPayload>; id: string; partialFields?: boolean }): Promise<{ success: boolean }> => {
        try {
            const { label, type, slug, displayType } = form;

            const isEmpty = [label, type, slug, displayType].some((v) => v === "" || v === null || v === undefined);

            if (isEmpty && !partialFields) {
                show({
                    type: "banner",
                    variant: "error",
                    message: "All fields are required.",
                });
                return { success: false };
            }

            const res = await UpdateMenu({ data: form, id });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: getErrorMessage(res.error, "Menu is Not Updated! Please try again."),
                });
                return { success: false };
            }

            show({
                type: "banner",
                variant: "success",
                message: "Menu updated successfully.",
            });

            return { success: true };
        } catch (error) {
            show({
                type: "banner",
                variant: "error",
                message: "Menu is Not Updated! Please try again.",
            });
            return { success: false };
        }
    };

    return { handleUpdateMenu, isLoading };
};

export const useDeleteMenuHandler = () => {
    const [DeleteMenu, { isLoading }] = useDeleteMenuMutation();
    const { show } = useNotification();

    const handleDeleteMenu = async ({ id }: { id: string }): Promise<{ success: boolean }> => {
        try {
            const res = await DeleteMenu({ id });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: getErrorMessage(res.error, "Menu is Not Deleted! Please try again."),
                });
                return { success: false };
            }

            show({
                type: "banner",
                variant: "success",
                message: "Menu deleted successfully.",
            });

            return { success: true };
        } catch (error) {
            show({
                type: "banner",
                variant: "error",
                message: "Menu is Not Deleted! Please try again.",
            });
            return { success: false };
        }
    };

    return { handleDeleteMenu, isLoading };
};

export const useReorderMenuHandler = () => {
    const [ReorderMenu, { isLoading }] = useReorderMenuMutation();
    const { show } = useNotification();

    // Success pe banner nahi dikhate, har arrow click pe noisy ho jata hai
    const handleReorderMenu = async ({ items }: { items: MenuOrderItem[] }): Promise<{ success: boolean }> => {
        try {
            const res = await ReorderMenu({ items });

            if (res.error) {
                show({
                    type: "banner",
                    variant: "error",
                    message: getErrorMessage(res.error, "Order is Not Updated! Please try again."),
                });
                return { success: false };
            }

            return { success: true };
        } catch (error) {
            show({
                type: "banner",
                variant: "error",
                message: "Order is Not Updated! Please try again.",
            });
            return { success: false };
        }
    };

    return { handleReorderMenu, isLoading };
};