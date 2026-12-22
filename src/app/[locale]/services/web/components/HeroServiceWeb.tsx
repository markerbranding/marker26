"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import {getServiceBySlug} from "@/app/globals/data/services.data";

export default function HeroServiceWeb() {
  const t = useTranslations("ServiceWeb");
  const rootRef = useRef<HTMLElement | null>(null);

  const {gsap, ScrollTrigger} = useGsapCore();

  const service = getServiceBySlug("web");
  if (!service) return null;


  return (
    <section className="section__hero" ref={rootRef}>
        <div className="column__1 col__top">
            <h1 className="hero__title">
                {t("heroTitle")}
            </h1>
            <h2>{t("heroSubtitle")}</h2>
        </div>

        <div className="column__1 col__bottom">
            
            <div className="display">
                <video
                className="hero__video"
                width={1920}
                height={1080}
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                >
                    <source
                        src="/home/videos/marker-reel-mobile.mp4"
                        type="video/mp4"
                        media="(max-width: 1024px)"
                    />

                    <source
                        src="/home/videos/marker-reel-desktop.mp4"
                        type="video/mp4"
                    />

                    Tu navegador no soporta la etiqueta de video.
                </video>
            </div>
            <div className="display__foot">
                {service.heroImage && (
                    <Image
                        src={service.heroImage}
                        {...blurPlaceholder(service.heroImage)}
                        alt=""
                        width={1920}
                        height={1080}
                        preload
                    />
                )}
            </div>
        </div>
    </section>
  );
}