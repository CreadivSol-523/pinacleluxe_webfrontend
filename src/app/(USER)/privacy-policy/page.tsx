import PrivacyPolicy from "@/view/User/privacy-policy/PrivacyPolicy";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Privacy Policy",
   description: "Understand how Pinacle Luxe collects, uses, and protects your personal data. Read our comprehensive privacy policy for complete transparency on data handling and your privacy rights.",
   keywords: ["privacy policy", "data protection", "personal information", "privacy rights"],
   openGraph: {
      title: "Privacy Policy | Pinacle Luxe",
      description: "Learn about how Pinacle Luxe protects your personal data and privacy.",
   },
};

const page = () => {
   return <PrivacyPolicy />;
};

export default page;
