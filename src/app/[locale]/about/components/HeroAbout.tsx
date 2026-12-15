"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import {prepareHeroIntro} from "@/app/globals/lib/heroIntro";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";

export default function HeroAbout() {
  const t = useTranslations("About");
  const rootRef = useRef<HTMLElement | null>(null);

  const {gsap} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !prepareHeroIntro(root)) return;

    const ctx = gsap.context(() => {
      gsap.timeline().from("[data-hero-intro-item]", {
        autoAlpha: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
      });
    }, root);

    return () => ctx.revert();
  }, [gsap]);


  return (
    <section className="section__hero" ref={rootRef} data-hero-intro="all" data-marker-x="70">
      <div className="column__2 col__top">
        <div className="col__left">
          <div className="content__wrapper">
            <div className="block__top">
              <h1 className="hero__title" data-hero-intro-item>
                {t("heroTitle")}
              </h1>
              <h2 className="hero__subtitle" data-hero-intro-item>
                {t("heroSubtitle")}
              </h2>
              <div className="btn__wrapper" data-hero-intro-item>
                <AnimatedButton
                  label={t("heroPrimaryCta")}
                  href="/projects"
                />
                
              </div>
            </div>
            <div className="block__bottom">
              <p className="hero__description" data-hero-intro-item>
                {t("heroDescription")}
              </p>
              
            </div>
          </div>
          
          
        </div>

        <div className="col__right">
          
          <div className="frame" data-hero-intro-item></div>

        </div>
      </div>

      
    </section>
  );
}