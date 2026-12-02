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

  /*
  useIsomorphicLayoutEffect(() => {
    if (!rootRef.current) return;
    if (!gsap || !ScrollTrigger) return;

    const root = rootRef.current;

    const colTop = root.querySelector<HTMLElement>(".column__2");
    const colLeft = root.querySelector<HTMLElement>(".col__left");
    const colRight = root.querySelector<HTMLElement>(".col__right");
    const video = root.querySelector<HTMLElement>(".hero__video");

    if (!colTop || !colLeft || !colRight || !video) return;

    const menu = 60;

    const ctx = gsap.context(() => {
      

      const introTl = gsap.timeline({
        defaults: {
          ease: "power3.out"
        }
      });

      introTl
        .from(".hero__title", {
          y: 40,
          opacity: 0,
          duration: 0.9
        })
        .from(
          ".hero__subtitle",
          {
            y: 20,
            opacity: 0,
            duration: 0.8
          },
          "-=0.65"
        )
        .from(
          ".hero__description",
          {
            y: 20,
            opacity: 0,
            duration: 0.8
          },
          "-=0.65"
        )
        .from(
          ".btn__wrapper",
          {
            y: 15,
            opacity: 0,
            duration: 0.7
          },
          "-=0.55"
        )
        .fromTo(
          ".col__bottom",
          {
            opacity: 0,
            scale: 0.8,
            y: 0,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "power3.out"
          },
          "-=0.5"
        )
        

      

      gsap.fromTo(
        video,
        {
          scale: 1,
          y: 0
        },
        {
          scale: 1.1,
          y: "0rem",
          ease: "none",
          scrollTrigger: {
            trigger: video,
            start: () => {
              const colTopHeight = colTop.offsetHeight;
              return `top ${colTopHeight + menu}`;
            },
            //end: `bottom top`,
            end: () => {
              const colTopHeight = colTop.offsetHeight;
              return `bottom ${colTopHeight + menu}`;
            },
            scrub: true,
            invalidateOnRefresh: true,
          }
        }
      );

      

      gsap.to([colLeft, colRight], {
        opacity: 0,
        filter: "blur(5px)",
        y: -50,
        scale: 0.9,
        ease: "none",
        scrollTrigger: {
          trigger: video,
          
          start: () => {
            const colTopHeight = colTop.offsetHeight;
            return `top ${colTopHeight + menu}`;
          },
          
          end: () => {
            const colTopHeight = colTop.offsetHeight;
            return `top ${menu + colTopHeight * 0.55}`;
          },
          scrub: true,
          invalidateOnRefresh: true,
          // markers: true
        }
      });
      
      let resizeRAF = 0;

      const handleResize = () => {
        cancelAnimationFrame(resizeRAF);

        resizeRAF = requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      };

      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        cancelAnimationFrame(resizeRAF);
      };
    }, root);

    return () => ctx.revert();
  }, [gsap, ScrollTrigger]);
  */

  return (
    <section className="section__hero" ref={rootRef} data-marker-x="0">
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
          
          
          
            <Image
            src={aboutData.heroImg.image}
            alt={t("motivationImageAlt")}
            placeholder="blur"
            className="motivation__image"
          />
        </div>
      </div>

      
    </section>
  );
}