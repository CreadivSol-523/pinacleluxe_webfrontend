import Checkout from "@/view/User/Checkout/Checkout";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Checkout",
   description: "Complete your purchase securely at Pinacle Luxe. Review your order, enter shipping details, and choose your preferred payment method.",
   keywords: ["checkout", "purchase", "payment", "order completion"],
   openGraph: {
      title: "Checkout | Pinacle Luxe",
      description: "Complete your purchase securely at Pinacle Luxe.",
   },
};

const page = () => {
   return <Checkout />;
};

export default page;
