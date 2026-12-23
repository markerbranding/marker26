// ProjectCard.tsx
"use client";

import "./project-cards.scss";
import Link from "next/link";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import {useLocale} from "next-intl";

export type ProjectCardProps = {
  slug: string;
  client: string;
  category: string;
  cardDescription: string;
  thumbnail: string;
  isLarge?: boolean;
  isNew?: boolean; // 👈 opcional, para load more
};

export default function ProjectCard({
  slug,
  client,
  category,
  cardDescription,
  thumbnail,
  isNew,
  isLarge
}: ProjectCardProps) {
  const locale = useLocale();
  const href = `/${locale}/projects/${slug}`;

  return (
    <article className={`card project-card card${isLarge ? " project-card--large" : ""}${isNew ? " card--new" : ""}`}>
      <Link href={href} className="project-card__link cardHover">
        <div className="project-card__thumb-wrapper">
          <Image
            src={thumbnail}
            {...blurPlaceholder(thumbnail)}
            alt={client}
            width={990}
            height={900}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="project-card__thumb"
          />
        </div>

        <div className="project-card__content">
          <span className="project-card__category">{category}</span>
          <h3 className="project-card__title">{client}</h3>
          <p className="project-card__description">{cardDescription}</p>
        </div>
      </Link>
    </article>
  );
}