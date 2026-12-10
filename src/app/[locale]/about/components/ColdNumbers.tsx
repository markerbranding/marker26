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

  const { gsap } = useGsapCore();
  const countSignature = JSON.stringify(items.map(({ key, number }) => [key, number]));

  const STEP = 1;
  const MIN_DURATION = 0.6;
  const MAX_DURATION = 1.6;

  useIsomorphicLayoutEffect(() => {
    if (!wrapperRef.current) return;

    const root = wrapperRef.current;

    const countItems = Array.from(
      root.querySelectorAll<HTMLElement>("[data-count]")
    );

    if (!countItems.length) return;

    const ctx = gsap.context(() => {
      countItems.forEach((el) => {
        const targetStr = el.getAttribute("data-count") ?? "0";
        const target = Number(targetStr);

        const card = el.closest<HTMLElement>(".card");

        if (!card || !Number.isFinite(target)) return;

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

        render();

        gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        })
          .from(card, { opacity: 0, y: 50, duration: 0.7, ease: "power3.out" })
          .to(obj, {
            value: target,
            duration,
            ease: "power2.out",
            onUpdate: render,
            onComplete: () => {
              el.textContent = String(target);
            },
          }, 0);
      });
    }, root);

    return () => ctx.revert();
  }, [gsap, countSignature]);

  if (!items.length) return null;

  return (
    <section className="section__numbers" data-marker-x="-10">
        <div className="column__1">
            {/*<p className="prefix">Al servicio de las empresas</p>*/}
            <ul
            role="list"
            ref={wrapperRef}
            className="cold__numbers__list"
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
                    <div className="data__text__value">
                      <p>{t(`${item.key}.description`)}</p>
                    </div>
                </li>
            ))}
            </ul>
        </div>
    </section>
  );
}
