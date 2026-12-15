import type {ProjectContentBlock} from "@/app/globals/data/projects.data";
import ProjectEditorialBlock, {type ProjectEditorialCopy} from "./ProjectEditorialBlock";
import ProjectConceptsBlock from "./ProjectConceptsBlock";
import ProjectLogoBlock from "./ProjectLogoBlock";
import ProjectGalleryBlock from "./ProjectGalleryBlock";

type ProjectContentBlocksProps = {
  blocks: readonly ProjectContentBlock[];
  editorial?: Record<string, string | ProjectEditorialCopy>;
  concepts?: Record<string, string>;
  logoLabel: string;
  projectTitle: string;
  gifBackground: string;
};

export default function ProjectContentBlocks({
  blocks,
  editorial,
  concepts,
  logoLabel,
  projectTitle,
  gifBackground,
}: ProjectContentBlocksProps) {
  return (
    <div className="project__blocks fadeCards">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "editorial": {
            const copy = editorial?.[block.key];
            return (
              <ProjectEditorialBlock
                key={index}
                layout={block.layout}
                {...(typeof copy === "string" ? {description: copy} : copy)}
              />
            );
          }
          case "concepts":
            return <ProjectConceptsBlock key={index} items={block.items} labels={concepts} />;
          case "logo":
            return <ProjectLogoBlock key={index} block={block} label={logoLabel} />;
          case "gallery":
            return (
              <ProjectGalleryBlock
                key={index}
                block={block}
                projectTitle={projectTitle}
                rowNumber={index + 1}
                gifBackground={gifBackground}
                className={block.layout === "sequence" ? "card" : "fadeInOut"}
              />
            );
        }
      })}
    </div>
  );
}
