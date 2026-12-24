// src/app/[locale]/page.tsx (o donde esté tu Home)
import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {localizedUrl, publicPaths, siteOrigin} from "@/app/globals/lib/siteSeo";
import {defaultLocale} from "i18n";
import "./page.scss";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroHomeV2 from "./components/HeroHomeV2";
import PreFooter from "@/app/globals/components/footer/PreFooter";
import ScrollVideo from "../globals/components/spline/ScrollVideo";
import IntroHome from "./components/IntroHome";

import ProjectCard from "@/app/globals/components/cards/ProjectCard";
import { projects } from "@/app/globals/data/projects.data";
import TestimonialsSlider from "../globals/components/testimonial/TestimonialsSlider";
import ClientsHome from "./components/ClientsHome";

import RecentProjectsHomeServer from "./components/RecentProjectsHome.server";
import RecentProjectsHomeClient from "./components/RecentProjectsHome.client";
import HorizontalScroll from "@/app/globals/components/layout/HorizontalScroll";
//import { homeHorizontalScroll } from "@/app/globals/data/horizontalScroll.data";
import ScrollFrames from "./components/ScrollFrames";

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteOrigin}/#organization`,
  name: "Marker",
  url: localizedUrl(defaultLocale, publicPaths.home),
  logo: `${siteOrigin}/logo_marker.svg`,
};

export const generateMetadata = pageMetadata("home", publicPaths.home);

export default async function HomePage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tProjects = await getTranslations({ locale, namespace: "Projects" });

  // 1) elegimos 5 destacados (y orden)
  const featured = projects
    .filter((p) => p.featuredInHome)
    .sort((a, b) => (a.homeOrder ?? 999) - (b.homeOrder ?? 999))
    .slice(0, 6);

  // 2) mapeamos al shape del card con traducciones (igual que en /projects)
  const featuredCards = featured.map((project) => {
    const data = tProjects.raw(project.slug) as {
      category: string;
      sector: string;
      client: string;
      cardDescription: string;
    };

    return {
      slug: project.slug,
      category: data.category,
      client: data.client,
      cardDescription: data.cardDescription,
      thumbnail: project.thumbnail
    };
  });

  const homeHorizontalScroll = {
    title: {
      h2: t("recentProjectsTitle"),
    },
    items: featuredCards,
  };

  return (
    <main id="Home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(organization).replace(/</g, "\\u003c")}}
      />
      
      <PageBackgroundSetter color="var(--color-initial)" navMode="light" />

      <HeroHomeV2 />
      <IntroHome />
      {/*  
      <ScrollVideo src="/videos/services_home_desktop.mp4" mobileSrc="/videos/services_home_mobile.mp4" />
      */}
      <ScrollFrames
        desktopFramesBase="/home/frames/desktop/frame_"
        mobileFramesBase="/home/frames/mobile/frame_"
        frameCount={176}
        mobileSubtractLastCard={true}
        desktopEndOffset={30}
      />


{/* 

      <HorizontalScroll
        data={homeHorizontalScroll}
        variant="projects"
        className="home__horizontal-projects"
        pinSelector=".section__horizontalScroll"
      />

       */}
      <RecentProjectsHomeClient>
        <RecentProjectsHomeServer locale={locale} />
      </RecentProjectsHomeClient>
     

      <ClientsHome />
      <TestimonialsSlider />

    </main>
  );
}