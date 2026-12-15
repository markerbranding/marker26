import Image from "next/image";
import type {ProjectContentBlock} from "@/app/globals/data/projects.data";

type Props = {
  block: Extract<ProjectContentBlock, {type: "logo"}>;
  label: string;
};

export default function ProjectLogoBlock({block, label}: Props) {
  const {media, background} = block;

  return (
    <div className="project__logo project__block--bleed fadeInOut" style={{backgroundColor: background}}>
      {media.type === "video" ? (
        <video src={media.src} poster={media.poster} aria-label={label} controls playsInline preload="metadata" />
      ) : typeof media.image === "string" ? (
        <div className="project__logo-image">
          <Image src={media.image} alt={label} fill sizes="100vw" />
        </div>
      ) : (
        <Image
          src={media.image}
          alt={label}
          sizes="100vw"
          placeholder={media.image.blurDataURL ? "blur" : "empty"}
        />
      )}
    </div>
  );
}
