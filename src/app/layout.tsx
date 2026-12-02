import type { Metadata } from "next";
import "./globals.css";
import { StoreHydration } from "@/Hooks/useHydration";
import { NotificationProvider } from "@/context/NotificationContext";
import StoreProvider from "./StoreProvider";
import LoaderOverlay from "@/components/Loader/LoaderOverlay";
import { interRegular, interMedium, interSemiBold } from "@/lib/fonts";

export const metadata: Metadata = {
   title: {
      default: "Pinacle Luxe",
      template: "%s | Pinacle Luxe",
   },
   description: "Discover luxury fashion and premium lifestyle products at Pinacle Luxe. Shop our curated collection of high-end clothing, accessories, and exclusive items.",
   keywords: ["luxury fashion", "premium clothing", "designer wear", "high-end accessories", "Pinacle Luxe"],
   openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Pinacle Luxe",
      title: "Pinacle Luxe",
      description: "Discover luxury fashion and premium lifestyle products at Pinacle Luxe.",
   },
   twitter: {
      card: "summary_large_image",
      title: "Pinacle Luxe",
      description: "Discover luxury fashion and premium lifestyle products at Pinacle Luxe.",
   },
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   // className="min-h-screen overflow-x-hidden"
   return (
      <html className={`${interRegular.variable} ${interMedium.variable} ${interSemiBold.variable}`}>
         <body className={`${interRegular.className}`}>
            <StoreProvider>
               <NotificationProvider>
                  <LoaderOverlay />
                  <StoreHydration />
                  {children}
               </NotificationProvider>
            </StoreProvider>
         </body>
      </html>
   );
}
