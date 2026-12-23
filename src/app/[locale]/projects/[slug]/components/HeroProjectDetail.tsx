"use client";

import {useRef, type CSSProperties, type ReactNode} from "react";
import Link from "next/link";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import {prepareHeroIntro} from "@/app/globals/lib/heroIntro";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";

type ProjectHeroProps = {
  locale: string;
  projectColor2: string;
  projectColor: string;
  cover: string;
  data: {
    category: string;
    categoryKey: string;
    coverAlt: string;
    client: string;
    description: string;
    sector: string;
    sectorKey: string;
  };
  disciplines?: readonly {key: string; label: string}[];
  editorial?: {
    year: number;
    about: ReactNode;
    labels: {sector: string; year: string};
  };
  labels: {
    section: string;
    titleDescription: string;
    disciplines: string;
  };
};

export default function HeroProjectDetail({
  locale,
  projectColor2,
  projectColor,
  cover,
  data,
  labels,
  editorial,
  disciplines,
}: ProjectHeroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const {gsap} = useGsapCore();

  useIsomorphicLayoutEffect(() => {
    if (!rootRef.current || !prepareHeroIntro(rootRef.current)) return;

    const ctx = gsap.context(() => {
      // top (breadcrumb + cliente + h1)
      gsap.from(".project-hero__top", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
      });

      // columna meta (sector + descripción)
      gsap.from(".project-hero__meta", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.15,
      });

      // imagen principal
      gsap.from(".project-hero__image", {
        opacity: 0,
        y: 20,
        duration: 0.9,
        ease: "power3.out",
        delay: 0.25,
      });
    }, rootRef);

    return () => ctx.revert();
  }, [gsap]);

  const disciplineList = !!disciplines?.length && (
    <div className="project-hero__disciplines">
      <h3 style={{color: projectColor2}}>{labels.disciplines}</h3>
      <ul role="list">
        {disciplines.map(({key, label}) => (
          <li key={key}>
            <Link className="underline" href={{pathname: `/${locale}/projects`, query: {discipline: key}}}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );

  const sectorLink = (
    <Link
      className="underline project-hero__sector-link"
      href={{pathname: `/${locale}/projects`, query: {sector: data.sectorKey}}}
    >
      {data.sector}
    </Link>
  );

  return (
    <section
      className={editorial ? "section__hero section__hero--editorial" : "section__hero"}
      style={{"--project-underline-color": projectColor2, "--project-overline-color": projectColor} as CSSProperties}
      ref={rootRef}
      data-hero-intro="all"
    >
      <div className="column__1 col__top project-hero__top" data-hero-intro-item>
        <div className="breadcrumb">
          <span>
            <Link className="underline" style={{color: projectColor2}} href={`/${locale}/projects`}>
              {labels.section}
            </Link>
            {" / "}
            <Link
              className="underline"
              style={{color: projectColor2}}
              href={{pathname: `/${locale}/projects`, query: {category: data.categoryKey}}}
            >
              {data.category}
            </Link>
              {" / "}
          </span>
        </div>
        {!editorial && <h3 style={{color: projectColor2}}>Cliente</h3>}
        <h1 className="project__title">{data.client}</h1>
      </div>

      {editorial ? (
        <div className="column__2 project-hero__meta project-hero__meta--editorial" data-hero-intro-item>
          <div className="col__left">
            {data.sector && (
              <div>
                <h3 style={{color: projectColor2}}>{editorial.labels.sector}</h3>
                <p>{sectorLink}</p>
              </div>
            )}
            {disciplineList}
            <div>
              <h3 style={{color: projectColor2}}>{editorial.labels.year}</h3>
              <p>{editorial.year}</p>
            </div>
          </div>
          <div className="col__right">
            {data.description && <p className="project-hero__headline">{data.description}</p>}
            {editorial.about}
          </div>
        </div>
      ) : (
        <div className="column__2 project-hero__meta" data-hero-intro-item>
          <div className="col__left">
            <h3 style={{color: projectColor2}}>Sector</h3>
            <p className="project__description">{sectorLink}</p>
            {disciplineList}
          </div>
          <div className="col__right">
            <h3 style={{color: projectColor2}}>{labels.titleDescription}</h3>
            <p className="project__description">{data.description}</p>
          </div>
        </div>
      )}

      <div className="column__1 col__bottom">
        <Image
          className="project-hero__image" data-hero-intro-item
          src={cover}
          {...blurPlaceholder(cover)}
          alt={data.coverAlt}
          width={1920}
          height={1080}
          quality={82}
          preload
          sizes="100vw"
        />
      </div>
    </section>
  );
}
