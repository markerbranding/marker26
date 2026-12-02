import "./page.scss";

import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";

import HeroAbout from "./components/HeroAbout";
import IntroAbout from "./components/IntroAbout";
import MotivationAbout from "./components/MotivationAbout";
import AboutMarkerExperience from "./components/AboutMarkerExperience";
import ColdNumbers from "./components/ColdNumbers";
import { aboutData } from "@/app/globals/data/about.data";
import TeamList from "./components/TeamList";

export default async function AboutPageSection() {
  return (
    <main id="About">
      <PageBackgroundSetter
        color="var(--color-primary-dark)"
        navMode="dark"
      />

      <AboutMarkerExperience
        desktopFramesBase="/about/marker/desktop/frame_"
        mobileFramesBase="/about/marker/desktop/frame_"
        frameCount={156}
      >
        <HeroAbout />
        <IntroAbout />
        <ColdNumbers items={aboutData.coldNumbers} />
        <MotivationAbout />
      </AboutMarkerExperience>
      <TeamList />
      
    </main>
  );
}