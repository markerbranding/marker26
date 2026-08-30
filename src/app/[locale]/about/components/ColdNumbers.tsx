"use client";

import React from "react";
import { useTranslations } from "next-intl";


import { useGsapCore } from "@/app/globals/lib/gsapClient";
import { useIsomorphicLayoutEffect } from "@/app/globals/hooks/useIsomorphicLayoutEffect";

type ColdNumberItem = {
  key: string;
  prefix?: string;
  suffix?: string;
  number: number;
};

interface ColdNumbersProps {
  items: readonly ColdNumberItem[];
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function ColdNumbers({ items }: ColdNumbersProps) {
  const t = useTranslations("About.coldNumbers");

  const wrapperRef = React.useRef<HTMLUListElement | null>(null);

  const { gsap, ScrollTrigger } = useGsapCore();

  const STEP = 1;
  const MIN_DURATION = 0.6;
  const MAX_DURATION = 1.6;

  useIsomorphicLayoutEffect(() => {
    if (!wrapperRef.current || !gsap || !ScrollTrigger) return;
    if (!items.length) return;

    const root = wrapperRef.current;

    const countItems = Array.from(
      root.querySelectorAll<HTMLElement>("[data-count]")
    );

    if (!countItems.length) return;

    const ctx = gsap.context(() => {
      countItems.forEach((el) => {
        const targetStr = el.getAttribute("data-count") ?? "0";
        const target = Number(targetStr);

        if (!Number.isFinite(target)) return;

        const duration = clamp(
          target / 40,
          MIN_DURATION,
          MAX_DURATION
        );

        const obj = {
          value: 0,
        };

        const render = () => {
          const stepped =
            Math.floor(obj.value / STEP) * STEP;

          const safe = Math.min(stepped, target);

          el.textContent = String(safe);
        };

        obj.value = 0;
        render();

        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,

          onEnter: () => {
            gsap.to(obj, {
              value: target,
              duration,
              ease: "power2.out",

              onUpdate: render,

              onComplete: () => {
                el.textContent = String(target);
              },
            });
          },
        });
      });

      ScrollTrigger.refresh();

      window.dispatchEvent(
        new CustomEvent("gsap:component-ready")
      );
    }, root);

    return () => ctx.revert();
  }, [gsap, ScrollTrigger, items]);

  if (!items.length) return null;

  return (
    <section className="section__numbers" data-marker-x="0">
        <div className="column__1">
            <h3 className="prefix">Al servicio de las empresas</h3>
            <ul
            role="list"
            ref={wrapperRef}
            className="cold__numbers__list fadeCards"
            >
            {items.map((item) => (
                <li key={item.key} className="card">
                    <div className="data__text__wrapper">
                        <h4>
                            {item.prefix && (
                            <span className="prefix">
                                {item.prefix}
                            </span>
                            )}

                            <span
                            className="coldNumber"
                            data-count={item.number}
                            aria-label={String(item.number)}
                            >
                            0
                            </span>

                            {item.suffix && (
                            <span className="suffix">
                                {item.suffix}
                            </span>
                            )}
                        </h4>
                        <h3>{t(`${item.key}.title`)}</h3>
                    </div>
                    <p>{t(`${item.key}.description`)}</p>
                </li>
            ))}
            </ul>
        </div>
    </section>
  );
}