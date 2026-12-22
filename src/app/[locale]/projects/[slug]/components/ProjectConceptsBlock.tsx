import type {CSSProperties} from "react";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import type {ProjectContentBlock} from "@/app/globals/data/projects.data";

type Props = {
  items: Extract<ProjectContentBlock, {type: "concepts"}>["items"];
  labels?: Record<string, string>;
};

export default function ProjectConceptsBlock({items, labels}: Props) {
  const concepts = items.filter((item) => item !== undefined);

  return (
    <div
      className="project__concepts fadeInOut"
      style={{"--concept-count": concepts.length} as CSSProperties}
    >
      {concepts.map(({key, image}) => (
        <figure key={key}>
          <div className="project__concept-image">
            <Image src={image} {...blurPlaceholder(image)} alt="" fill sizes="(max-width: 768px) 50vw, 45vw" />
          </div>
          {labels?.[key] && <figcaption><span>{labels[key]}</span></figcaption>}
        </figure>
      ))}
    </div>
  );
}
