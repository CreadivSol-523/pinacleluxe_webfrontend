import ProductPage from "@/view/User/Product/ProductPage";
import type { Metadata } from "next";

type Props = {
   params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { id } = await params;

   try {
      const baseUrl = process.env.NEXT_PUBLIC_PORT || "";
      const res = await fetch(`${baseUrl}/api/product/${id}`);
      const data = await res.json();
      const product = data?.product;

      if (!product) {
         return {
            title: "Product Not Found",
            description: "The requested product could not be found at Pinacle Luxe.",
         };
      }

      return {
         title: product.name,
         description: product.description ? product.description.slice(0, 160) : `Shop ${product.name} at Pinacle Luxe. Discover premium luxury fashion and accessories.`,
         keywords: [product.name, product.badge, "luxury product", "Pinacle Luxe"].filter(Boolean) as string[],
         openGraph: {
            title: `${product.name} | Pinacle Luxe`,
            description: product.description ? product.description.slice(0, 160) : `Shop ${product.name} at Pinacle Luxe.`,
            images: product.thumbnail ? [product.thumbnail] : [],
         },
      };
   } catch {
      return {
         title: "Product Details",
         description: "Explore luxury fashion products at Pinacle Luxe.",
      };
   }
}

const page = () => {
   return <ProductPage />;
};

export default page;
