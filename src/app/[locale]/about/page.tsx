import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import "./page.scss";

import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";

import HeroAbout from "./components/HeroAbout";
import IntroAbout from "./components/IntroAbout";
import MotivationAbout from "./components/MotivationAbout";
import AboutMarkerExperience from "./components/AboutMarkerExperience";
import ColdNumbers from "./components/ColdNumbers";
import { aboutData } from "@/app/globals/data/about.data";
import TeamList from "./components/TeamList";
import DivisorAbout from "./components/DivisorAbout";

export const generateMetadata = pageMetadata("about", publicPaths.about);

export default async function AboutPageSection() {
  // Cambia esta ruta cuando esté lista la secuencia vertical para tablet y móvil.
  const mobileMarkerFrames = "/about/marker/desktop/frame_";

  return (
    <main id="About">
      <PageBackgroundSetter
        color="var(--color-initial)"
        navMode="light"
      />

      <AboutMarkerExperience
        desktopFramesBase="/about/marker/desktop/frame_"
        mobileFramesBase={mobileMarkerFrames}
        frameCount={156}
      >
        <HeroAbout />
        <IntroAbout />
        <ColdNumbers items={aboutData.coldNumbers} />
        <DivisorAbout />
        <MotivationAbout />
      </AboutMarkerExperience>
      <TeamList />
      
    </main>
  );
}
