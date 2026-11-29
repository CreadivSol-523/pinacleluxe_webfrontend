export type LayoutKind = "type" | "category";
export type SectionKind = "grid" | "spotlight";
export type ImagePosition = "left" | "center" | "right";

export const IMAGE_POSITIONS: ImagePosition[] = ["left", "center", "right"];

export interface LayoutSection {
    kind: SectionKind;
    count: number;
    image?: string; // optional, is section ki apni Cloudinary image
    imagePosition?: ImagePosition; // image ho to hi, default "center"
}

export interface CollectionLayout {
    _id: string;
    kind: LayoutKind;
    key: string; // "shop", "new-arrival" ya category slug
    label: string;
    image: string; // legacy: purane layouts ka spotlight fallback (naye layouts mein section image use hogi)
    sections: LayoutSection[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Save payload: sirf wahi fields bhejo jo badalni hain
export type CollectionLayoutPayload = Partial<Pick<CollectionLayout, "label" | "image" | "sections" | "isActive">>;