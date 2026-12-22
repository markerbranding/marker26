// TeamCard.tsx
"use client";

import "./team-cards.scss";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import {useLocale} from "next-intl";

export type TeamCardProps = {
  teamName: string;
  teamPosition: string;
  teamDescription: string;
  thumbnail: string;
};

export default function TeamCard({
  teamName,
  teamPosition,
  teamDescription,
  thumbnail,
}: TeamCardProps) {
  const locale = useLocale();

  return (
    <article className={`card team-card`}>
        <div className="thumb">
          <Image
            src={thumbnail}
            {...blurPlaceholder(thumbnail)}
            alt={`${teamName} - ${teamPosition} - Marker Branding`}
            width={960}
            height={1066}
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="team-card__thumb"
          />
        </div>

        <div className="content">
          <h3 className="team__name">{teamName}</h3>
          <span className="team-card__title">{teamPosition}</span>
          <p className="team-card__description">{teamDescription}</p>
        </div>
    </article>
  );
}