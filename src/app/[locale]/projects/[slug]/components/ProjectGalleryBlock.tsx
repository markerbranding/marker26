import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import type {GalleryBlock} from "@/app/globals/data/projects.data";

type ProjectGalleryBlockProps = {
  block: GalleryBlock;
  projectTitle: string;
  rowNumber: number;
  gifBackground: string;
  className?: string;
};

export default function ProjectGalleryBlock({
  block,
  projectTitle,
  rowNumber,
  gifBackground,
  className = "",
}: ProjectGalleryBlockProps) {
  const sizes = block.fullBleed
    ? "100vw"
    : block.layout === "three"
      ? "(max-width: 768px) 100vw, 33vw"
      : "(min-width: 1024px) 70vw, 100vw";

  return (
    <div className={`project__gallery-row project__gallery-row--${block.layout} ${block.fullBleed ? "project__block--bleed" : ""} ${className}`}>
      {block.images.map((image, index) => {
        const alt = `${projectTitle} – ${rowNumber}-${index + 1}`;
        const isPath = typeof image === "string";
        const isGif = isPath && /\.gif(?:[?#]|$)/i.test(image);

        return (
          <div
            key={index}
            className={`project__gallery-item${isPath && !isGif ? " project__gallery-item--fill" : ""}`}
          >
            {isGif ? (
              <Image
                src={image}
                {...blurPlaceholder(image)}
                alt={alt}
                width={1600}
                height={900}
                unoptimized
                className="project__gallery-gif"
                style={{backgroundColor: gifBackground}}
              />
            ) : isPath ? (
              <Image src={image} {...blurPlaceholder(image)} alt={alt} fill sizes={sizes} quality={82} />
            ) : (
              <Image
                src={image}
                {...blurPlaceholder(image)}
                alt={alt}
                sizes={sizes}
                quality={82}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
