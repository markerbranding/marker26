"use client";

import {useRef} from "react";
import {useTranslations, useLocale} from "next-intl";
import {prepareHeroIntro} from "@/app/globals/lib/heroIntro";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";

import ScrollToButton from "@/app/globals/components/buttons/ScrollToButton";

export default function HeroContact() {
  const t = useTranslations("Contact");
  const rootRef = useRef<HTMLElement | null>(null);
  const locale = useLocale();

  const {gsap} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    if (!rootRef.current || !prepareHeroIntro(rootRef.current)) return;

    const ctx = gsap.context(() => {

        const tl = gsap.timeline({
            defaults: {
            ease: "power3.out"
            }
        });

        tl.from(".hero__title", {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
        })

        .from(".hero__subtitle", {
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
        }, "-=0.6")

         .from(".btn__wrapper", {
            opacity: 0,
            y: 20,
            duration: 0.8,
        }, "-=0.6");
    }, rootRef);

    return () => ctx.revert();
  }, [gsap]);

  return (
    <section className="section__hero" ref={rootRef} data-hero-intro="all">
        <div className="column__2">
            <div className="col__left">
                <h1 className="hero__title" data-hero-intro-item>
                    {t("heroTitle")}
                </h1>

                <h2 className="hero__subtitle" data-hero-intro-item>
                    {t("heroSubtitle")}
                </h2>
                <div className="btn__wrapper" data-hero-intro-item>
                    <ScrollToButton
                        label={t("heroCta1")}
                        targetId="section__form"
                        className="btn__gray"
                    />
    
                    <AnimatedButton
                        label={t("heroCta2")}
                        href={`/${locale}/quote/`}
                        className="btn__red"
                    />
                </div>
            </div>

            <div className="col__right">
            
            </div>
        </div>
    </section>
  );
}