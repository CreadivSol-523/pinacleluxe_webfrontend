import type { Metadata } from "next";
import "./globals.css";
import { StoreHydration } from "@/Hooks/useHydration";
import { NotificationProvider } from "@/context/NotificationContext";
import StoreProvider from "./StoreProvider";
import { interRegular, interMedium, interSemiBold } from "@/lib/fonts";
import PageLoader from "../components/PageLoader/PageLoader";

export const metadata: Metadata = {
   metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://pinacleluxe.com"),
   title: {
      default: "Pinacle Luxe",
      template: "%s | Pinacle Luxe",
   },
   description: "Discover luxury fashion and premium lifestyle products at Pinacle Luxe. Shop our curated collection of high-end clothing, accessories, and exclusive items.",
   keywords: ["luxury fashion", "premium clothing", "designer wear", "high-end accessories", "Pinacle Luxe"],
   robots: {
      index: true,
      follow: true,
      googleBot: {
         index: true,
         follow: true,
         "max-video-preview": -1,
         "max-image-preview": "large",
         "max-snippet": -1,
      },
   },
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
   alternates: {
      canonical: "/",
   },
   icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon-16x16.png",
      apple: "/apple-touch-icon.png",
   },
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="en" suppressHydrationWarning className={`${interRegular.variable} ${interMedium.variable} ${interSemiBold.variable}`}>
         <head>
            <script
               dangerouslySetInnerHTML={{
                  __html: `try{if(sessionStorage.getItem("pl-loader-seen")==="1")document.documentElement.setAttribute("data-pl-seen","1")}catch(e){}`,
               }}
            />
         </head>
         <body className={`${interRegular.className}`}>
            <StoreProvider>
               <NotificationProvider>
                  <StoreHydration />
                  <PageLoader />
                  {children}
               </NotificationProvider>
            </StoreProvider>
         </body>
      </html>
   );
}
