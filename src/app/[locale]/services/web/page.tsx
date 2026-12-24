import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import "./page.scss";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import ServiceDetails from "../components/ServiceDetails";
import HeroAServiceWeb from "./components/HeroServiceWeb";
import IntroServiceWeb from "./components/IntroServiceWeb";


type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export const generateMetadata = pageMetadata("web", publicPaths.web);

export default async function WebServicePage({ params }: PageProps) {

  const { locale } = await params;

  return (
    <main id="ServiceWeb">
        <PageBackgroundSetter color="#262a2f" navMode="dark" />
        <HeroAServiceWeb />
        <IntroServiceWeb />
        <ServiceDetails locale={locale} service="web" />
    </main>
  );
}