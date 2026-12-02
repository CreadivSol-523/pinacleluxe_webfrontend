// app/about/page.tsx  (apne asli About route ke folder mein rakho)
import AboutUS from "@/view/User/AboutUS/AboutUS";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLd, webPageJsonLd } from "@/lib/seo/jsonld";
import Breadcrumbs from "../../../lib/seo/Breadcrumbs";

// TODO: apne asli URL path se match karo ("/about", "/about-us" ...) — canonical, schema, breadcrumb sab isi se bante hain
const PATH = "/about";
const TITLE = "About Pinacle Luxe – Our Story & Craftsmanship";
const DESCRIPTION = "Learn about Pinacle Luxe - our story, heritage, and commitment to luxury fashion. Discover the craftsmanship and vision behind our premium collections.";

export const metadata = buildMetadata({
   title: TITLE,
   description: DESCRIPTION,
   path: PATH,
   keywords: ["about Pinacle Luxe", "luxury brand story", "fashion heritage", "our story"],
   // images na do to config ki DEFAULT_OG_IMAGE use hoti hai; khaas image ho to: images: ["/about-share.jpg"]
});

const page = () => {
   return (
      <>
         <JsonLd data={webPageJsonLd({ name: TITLE, description: DESCRIPTION, path: PATH, type: "AboutPage" })} />
         {/* Sirf BreadcrumbList schema (visible breadcrumb page ke design mein nahi hai). Dikhana ho to visual={false} hata do */}
         <Breadcrumbs items={[{ name: "About Us", href: PATH }]} visual={false} />
         <AboutUS />
      </>
   );
};

export default page;
