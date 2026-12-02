import ContactUS from "@/view/User/ContactUS/ContactUS";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Contact Us",
   description: "Get in touch with Pinacle Luxe client services. Contact us via phone, WhatsApp, email, or live chat for personalized assistance with your luxury shopping experience.",
   keywords: ["contact Pinacle Luxe", "customer service", "client services", "luxury support"],
   openGraph: {
      title: "Contact Us | Pinacle Luxe",
      description: "Get in touch with Pinacle Luxe client services for personalized assistance.",
   },
};

const page = () => {
   return <ContactUS />;
};

export default page;
