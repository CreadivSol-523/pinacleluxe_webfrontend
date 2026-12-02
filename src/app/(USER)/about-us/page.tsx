import AboutUS from "@/view/User/AboutUS/AboutUS";
import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
   title: "About Us",
   description: "Learn about Pinacle Luxe - our story, heritage, and commitment to luxury fashion. Discover the craftsmanship and vision behind our premium collections.",
   keywords: ["about Pinacle Luxe", "luxury brand story", "fashion heritage", "our story"],
   openGraph: {
      title: "About Us | Pinacle Luxe",
      description: "Learn about Pinacle Luxe - our story, heritage, and commitment to luxury fashion.",
   },
};

const page = () => {
   return <AboutUS />;
};

export default page;
