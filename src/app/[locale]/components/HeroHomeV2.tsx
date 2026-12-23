"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import ScrollToButton from "@/app/globals/components/buttons/ScrollToButton";
import {prepareHeroIntro} from "@/app/globals/lib/heroIntro";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import Link from "next/link";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";

import "./HeroHomeV2.scss";

const tabletQuery = "(max-width: 1024px)";

export default function HeroHomeV2() {
  const t = useTranslations("Home");

  const rootRef = useRef<HTMLElement | null>(null);
  const videoFrameRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const descriptionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const {gsap} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const videoFrame = videoFrameRef.current;
    const title = titleRef.current;
    const description = descriptionRef.current;
    const video = videoRef.current;

    if (!root || !videoFrame || !title || !description || !video) return;

    const videoMedia = window.matchMedia(tabletQuery);
    const reloadVideo = () => video.load();
    videoMedia.addEventListener("change", reloadVideo);

    const media = gsap.matchMedia(root);

    media.add("(width > 1024px)", () => {
      const rootStyles = getComputedStyle(root);
      const lightBg = rootStyles.getPropertyValue("--color-initial").trim();
      const darkBg = rootStyles.getPropertyValue("--color-primary-dark").trim();

      // La entrada vive en los elementos interiores para que el scroll
      // pueda animar sus contenedores de forma independiente.
      if (prepareHeroIntro(root)) {
        gsap.timeline({defaults: {ease: "power3.out"}})
          .from(".hero-v2__eyebrow", {opacity: 0, y: 20, duration: 0.6})
          .from(".hero-v2__title", {opacity: 0, y: 35, duration: 0.9}, "-=0.35")
          .from(".v2__buttons", {opacity: 0, y: 20, duration: 0.7}, "-=0.5")
          .from(".hero-v2__description", {opacity: 0, y: 25, duration: 0.8}, "-=0.45")
          .from(videoFrame, {opacity: 0, scale: 0.92, duration: 1.1}, "-=0.75");
      }

      const scrollTl = gsap.timeline({
        defaults: {ease: "none"},
        scrollTrigger: {
          trigger: root,
          start: "top var(--nav-height)",
          end: "bottom bottom",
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
          height: () => frameSize("--hero-video-height"),
        },
        {width: "100%", height: "100svh", duration: 1},
        0
      );

      scrollTl.fromTo(
        description,
        {opacity: 1, x: 0, y: 0, filter: "blur(0px)"},
        {
          opacity: 0,
          x: -200,
          filter: "blur(5px)",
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
          x: -20,
          y: -150,
          filter: "blur(5px)",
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
      videoMedia.removeEventListener("change", reloadVideo);
    };
  }, [gsap]);

  return (
    <section className="section__hero-v2" ref={rootRef} data-hero-intro="desktop">
      {/* =========================
          CONTENIDO
      ========================== */}

      <div className="hero-v2__content">
        <div className="column__2 hero-v2__main" ref={titleRef}>
          <div className="col__left">
            <div className="hero-v2__copy">
              <h1 className="hero-v2__eyebrow" data-hero-intro-item>
                {t("heroTitle")}
              </h1>

              <h2 className="hero-v2__title" data-hero-intro-item>
                {t("heroSubtitle")}
              </h2>

              <div className="btn__wrapper v2__buttons" data-hero-intro-item>
                <ScrollToButton
                  label={t("heroPrimaryCta")}
                  targetId="intro"
                />

                <AnimatedButton
                label={t("heroSecondaryCta")}
                href="/projects"
                className="btn__gray"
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
            <p className="hero-v2__description" data-hero-intro-item>
              {t("heroDescription")}
            </p>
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

      <div className="hero-v2__media-track">
        <div className="hero-v2__media-sticky">
          <div
            className="hero-v2__video-frame" data-hero-intro-item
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