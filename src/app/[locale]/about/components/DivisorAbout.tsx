"use client";

import {useRef} from "react";
import {useTranslations, useLocale} from "next-intl";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import Image from "next/image";
import {aboutData} from "@/app/globals/data/about.data";

export default function DivisorAbout() {
  const t = useTranslations("About");
  const rootRef = useRef<HTMLElement | null>(null);
  const locale = useLocale();

  const {gsap, ScrollTrigger} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {

        const tl = gsap.timeline({
            defaults: {
            ease: "power3.out"
            }
        });

        tl.from(".title", {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
        })

        .from(".subtitle", {
            y: 20,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
        }, "-=0.6")

         .from(".description", {
            opacity: 0,
            y: 20,
            duration: 0.8,
        }, "-=0.6");
    }, rootRef);

    return () => ctx.revert();
  }, [gsap]);

  return (
    <section className="section__divisor" ref={rootRef} data-marker-x="-30">
        <div className="column__1">
            <div className="img__wrapper">
                <Image
                    src={aboutData.divisor.image}
                    alt={t("motivationImageAlt")}
                    placeholder="blur"
                    className="motivation__image"
                />
            </div>
        </div>
    </section>
  );
}