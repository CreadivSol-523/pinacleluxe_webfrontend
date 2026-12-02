import FrequentlyAskedQuestions from "@/view/User/FrequentlyAskedQuestions/FrequentlyAskedQuestions";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Frequently Asked Questions",
   description: "Find answers to common questions about Pinacle Luxe products, shipping, returns, and customer service. Browse our comprehensive FAQ section for quick solutions.",
   keywords: ["FAQ", "frequently asked questions", "help", "customer support", "product information"],
   openGraph: {
      title: "Frequently Asked Questions | Pinacle Luxe",
      description: "Find answers to common questions about Pinacle Luxe products and services.",
   },
};

const page = () => {
   return <FrequentlyAskedQuestions />;
};

export default page;
