"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
//import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";
import Image from "next/image";
import {aboutData} from "@/app/globals/data/about.data";

export default function HeroAbout() {
  const t = useTranslations("About");
  const rootRef = useRef<HTMLElement | null>(null);

  const {gsap, ScrollTrigger} = useGsapCore();


  return (
    <section className="section__hero" ref={rootRef} data-marker-x="70">
      <div className="column__2 col__top">
        <div className="col__left">
          <div className="content__wrapper">
            <div className="block__top">
              <h1 className="hero__title">
                {t("heroTitle")}
              </h1>
              <h2 className="hero__subtitle">
                {t("heroSubtitle")}
              </h2>
              <div className="btn__wrapper">
                <AnimatedButton
                  label={t("heroPrimaryCta")}
                  href="/projects"
                />
                
              </div>
            </div>
            <div className="block__bottom">
              <p className="hero__description">
                {t("heroDescription")}
              </p>
              
            </div>
          </div>
          
          
        </div>

        <div className="col__right">
          
          <div className="frame"></div>
            {/*<Image
            src={aboutData.heroImg.image}
            alt={t("motivationImageAlt")}
            placeholder="blur"
            className="motivation__image"
          />*/}
        </div>
      </div>

      
    </section>
  );
}