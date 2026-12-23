"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useGsapCore } from "@/app/globals/lib/gsapClient";

const BATCH_SELECTORS = [
  ".fadeInOut h1",
  ".fadeInOut h2",
  ".fadeInOut h3",
  ".fadeInOut h4",
  ".fadeInOut p",
  ".fadeInOut span",
  ".fadeInOut li",
  ".fadeInOut picture",
  ".fadeInOut img",
  ".fadeInOut video",
  ".fadeInOut .btn",
];

const CARD_SELECTOR = ".fadeCards .card";
const OPACITY_CARD_SELECTOR = ".fadeCardsB .card";

export default function GsapGlobalEffects() {
  const { gsap, ScrollTrigger } = useGsapCore();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    let ctx: ReturnType<typeof gsap.context> | null = null;
    let refreshFrame = 0;
    const scheduleRefresh = () => {
      if (refreshFrame) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh();
      });
    };

    const project = document.getElementById("ProjectDetail");
    const observer = project ? new ResizeObserver(scheduleRefresh) : undefined;
    if (project) {
      observer?.observe(project);
      project.addEventListener("load", scheduleRefresh, true);
    }

    const init = () => {

      if (ctx) ctx.revert();

      ctx = gsap.context(() => {
        const opacityCards = gsap.utils.toArray<HTMLElement>(OPACITY_CARD_SELECTOR);
        const animatedCards = new Set(opacityCards);
        const movingCards = gsap.utils.toArray<HTMLElement>(CARD_SELECTOR).filter((card) => !animatedCards.has(card));

        for (const [cards, moves] of [[movingCards, true], [opacityCards, false]] as const) {
          if (!cards.length) continue;
          const show = moves ? { opacity: 1, y: 0 } : { opacity: 1 };
          const hide = moves ? { opacity: 0, y: 50 } : { opacity: 0 };
          gsap.set(cards, hide);

          ScrollTrigger.batch(cards, {
            start: "top 85%",
            end: "bottom 20%",
            once: false,
            onEnter: (batch) =>
              gsap.to(batch, {
                ...show,
                duration: 0.7,
                ease: "power3.out",
                stagger: 0.08,
                overwrite: true,
              }),
            onEnterBack: (batch) =>
              gsap.to(batch, {
                ...show,
                duration: 0.7,
                ease: "power3.out",
                stagger: 0.06,
                overwrite: true,
              }),
            onLeaveBack: (batch) =>
              gsap.to(batch, {
                ...hide,
                duration: 0.5,
                ease: "power3.out",
                overwrite: true,
              }),
          });
        }

        const elements = BATCH_SELECTORS
          .flatMap((sel) => gsap.utils.toArray<HTMLElement>(sel))
          .filter((el) => el && !el.closest(`${CARD_SELECTOR}, ${OPACITY_CARD_SELECTOR}`));

        if (elements.length) {
          gsap.set(elements, { opacity: 0, y: 50 });

          ScrollTrigger.batch(elements, {
            start: "top 90%",
            end: "bottom 20%",
            once: false,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.08,
                overwrite: true,
              }),
            onEnterBack: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.06,
                overwrite: true,
              }),
            onLeaveBack: (batch) =>
              gsap.to(batch, {
                opacity: 0,
                y: 50,
                duration: 0.6,
                ease: "power3.out",
                overwrite: true,
              }),
          });
        }

        // refresca después del render + triggers
        scheduleRefresh();
      });

    };

    // Espera a que los componentes con layout complejo estén listos
    window.addEventListener("gsap:component-ready", init);

    // También corre normalmente por si no hay componentes que disparen el evento
    const timer = setTimeout(init, 100);

    return () => {
      window.removeEventListener("gsap:component-ready", init);
      clearTimeout(timer);
      observer?.disconnect();
      project?.removeEventListener("load", scheduleRefresh, true);
      if (refreshFrame) cancelAnimationFrame(refreshFrame);
      if (ctx) ctx.revert();
    };
  }, [gsap, ScrollTrigger, pathname]);

  return null;
}