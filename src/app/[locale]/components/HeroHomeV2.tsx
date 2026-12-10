"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import Link from "next/link";

import "./HeroHomeV2.scss";

const tabletQuery = "(max-width: 1024px)";

export default function HeroHomeV2() {
  const t = useTranslations("Home");

  const rootRef = useRef<HTMLElement | null>(null);
  const mediaTrackRef = useRef<HTMLDivElement | null>(null);
  const videoFrameRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const descriptionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const {gsap} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const mediaTrack = mediaTrackRef.current;
    const videoFrame = videoFrameRef.current;
    const title = titleRef.current;
    const description = descriptionRef.current;
    const video = videoRef.current;

    if (!root || !mediaTrack || !videoFrame || !title || !description || !video) return;

    const rootStyles = getComputedStyle(root);
    const lightBg = rootStyles.getPropertyValue("--color-initial").trim();
    const darkBg = rootStyles.getPropertyValue("--color-primary-dark").trim();

    const ctx = gsap.context(() => {
      // La entrada vive en los elementos interiores para que el scroll
      // pueda animar sus contenedores de forma independiente.
      gsap.timeline({defaults: {ease: "power3.out"}})
        .from(".hero-v2__eyebrow", {opacity: 0, y: 20, duration: 0.6})
        .from(".hero-v2__title", {opacity: 0, y: 35, duration: 0.9}, "-=0.35")
        .from(".v2__buttons", {opacity: 0, y: 20, duration: 0.7}, "-=0.5")
        .from(".hero-v2__description", {opacity: 0, y: 25, duration: 0.8}, "-=0.45")
        .from(videoFrame, {opacity: 0, scale: 0.92, duration: 1.1}, "-=0.75");
    }, root);

    const media = gsap.matchMedia();
    let previousTablet: boolean | undefined;

    media.add({
      viewport: "(min-width: 0px)",
      tablet: tabletQuery,
      mobile: "(max-width: 768px)",
    }, ({conditions}) => {
      const tablet = Boolean(conditions?.tablet);
      const mobile = Boolean(conditions?.mobile);

      if (previousTablet !== undefined && previousTablet !== tablet) {
        // Vuelve a evaluar los <source> cuando cambia el formato del video.
        video.load();
      }
      previousTablet = tablet;

      const scrollTl = gsap.timeline({
        defaults: {ease: "none"},
        scrollTrigger: {
          trigger: tablet ? mediaTrack : root,
          start: tablet ? "clamp(top 90%)" : "top 70px",
          end: tablet ? "top 20%" : "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      const frameSize = (property: string) =>
        getComputedStyle(videoFrame).getPropertyValue(property).trim();

      scrollTl.fromTo(
        videoFrame,
        {
          width: () => frameSize("--hero-video-width"),
          ...(!tablet && {height: () => frameSize("--hero-video-height")}),
        },
        {width: "100%", ...(!tablet && {height: "100svh"}), duration: 1},
        0
      );

      const blur = mobile ? "blur(0px)" : tablet ? "blur(3px)" : "blur(5px)";

      scrollTl.fromTo(
        description,
        {opacity: 1, x: 0, y: 0, filter: "blur(0px)"},
        {
          opacity: 0,
          x: mobile ? 0 : tablet ? -64 : -200,
          y: mobile ? -16 : 0,
          filter: blur,
          duration: 0.3,
          immediateRender: false,
          ease: "power3.inOut",
        },
        0.05
      );

      scrollTl.fromTo(
        title,
        {opacity: 1, x: 0, y: 0, filter: "blur(0px)"},
        {
          opacity: 0,
          x: tablet ? 0 : -20,
          y: mobile ? -24 : tablet ? -70 : -150,
          filter: blur,
          duration: 0.3,
          immediateRender: false,
        },
        0.05
      );

      scrollTl.fromTo(
        root,
        {backgroundColor: lightBg},
        {backgroundColor: darkBg, duration: 0.75},
        0.25
      );
    });

    return () => {
      media.revert();
      ctx.revert();
    };
  }, [gsap]);

  return (
    <section className="section__hero-v2" ref={rootRef}>
      {/* =========================
          CONTENIDO
      ========================== */}

      <div className="hero-v2__content">
        <div className="column__2 hero-v2__main" ref={titleRef}>
          <div className="col__left">
            <div className="hero-v2__copy">
              <h1 className="hero-v2__eyebrow">
                {t("heroTitle")}
              </h1>

              <h2 className="hero-v2__title">
                {t("heroSubtitle")}
              </h2>

              <div className="btn__wrapper v2__buttons">
                <AnimatedButton
                  label={t("heroPrimaryCta")}
                  href="/projects"
                />

                
              </div>
            </div>
          </div>

          {/* Reserva visual donde nace el video */}
          <div className="col__right" />
        </div>

        <div
          className="column__2 hero-v2__description-row"
          ref={descriptionRef}
        >
          <div className="col__left">
            <p className="hero-v2__description">
              {t("heroDescription")}
            </p>
            <Link href="/projects" className="underline">Ver proyectos</Link>
            {/*<AnimatedButton
              label={t("heroSecondaryCta")}
              href="/projects"
              className="btn__gray"
            />*/}
          </div>

          <div className="col__right" />
        </div>
      </div>

      {/* =========================
          VIDEO STICKY
      ========================== */}

      <div className="hero-v2__media-track" ref={mediaTrackRef}>
        <div className="hero-v2__media-sticky">
          <div
            className="hero-v2__video-frame"
            ref={videoFrameRef}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            >
              <source
                src="/home/videos/marker-reel-mobile.mp4"
                type="video/mp4"
                media={tabletQuery}
              />

              <source
                src="/home/videos/marker-reel-desktop.mp4"
                type="video/mp4"
              />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}