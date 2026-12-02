import CollectionPage from "@/view/User/Collection/CollectionPage";
import type { Metadata } from "next";

type Props = {
   params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { id } = await params;

   // Replace hyphens with spaces and capitalize each word
   const formattedTitle = id
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

   return {
      title: formattedTitle,
      description: "Explore our exclusive collection at Pinacle Luxe. Discover premium luxury fashion and curated items.",
   };
}

const page = () => {
   return <CollectionPage />;
};

export default page;
