export type MenuDisplayType = "link" | "mega";

// Admin GET pe categories populate hoti hain
export interface MenuCategory {
    _id: string;
    name: string;
    slug?: string;
    image?: string;
}

export interface MenuGroup {
    _id?: string;
    label: string;
    children: MenuCategory[];
}

export interface Menu {
    _id: string;
    label: string;
    // Product filter type: URL mein jata hai aur getProducts API isi se filter hoti hai
    type: string;
    // Navbar mein link dikhega ya mega menu
    displayType: MenuDisplayType;
    slug: string;
    children: MenuGroup[];
    order: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

// Backend ko bhejte waqt groups ke andar sirf category IDs jati hain
export interface MenuGroupPayload {
    label: string;
    children: string[];
}

export interface MenuPayload {
    label: string;
    type: string;
    displayType: MenuDisplayType;
    slug: string;
    children: MenuGroupPayload[];
    order?: number;
    isActive: boolean;
}

export interface MenuOrderItem {
    id: string;
    order: number;
}