"use client";

import {useTranslations} from "next-intl";

import {aboutData} from "@/app/globals/data/about.data";
import TeamCard from "@/app/globals/components/cards/TeamCard";

export default function TeamList() {
  const t = useTranslations("About");

  return (
    <section className="section__team">

        <div className="column__1">
            <p className="prefix">
                {t("teamTitle")}
            </p>
        </div>

        <div className="column__1">
            <ul role="list" className="listado fadeCards">
            {aboutData.team.map((person) => (
                <li key={person.key}>

                <TeamCard
                    teamName={t(`team.${person.key}.name`)}
                    teamPosition={t(`team.${person.key}.position`)}
                    teamDescription={t(`team.${person.key}.description`)}
                    thumbnail={person.thumbnail}
                />

                </li>
            ))}
            </ul>
        </div>
    </section>
  );
}