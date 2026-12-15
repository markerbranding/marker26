import type {ProjectEditorialLayout} from "@/app/globals/data/projects.data";

export type ProjectEditorialCopy = {
  title?: string;
  description?: string;
};

type ProjectEditorialBlockProps = ProjectEditorialCopy & {
  layout: ProjectEditorialLayout;
};

export default function ProjectEditorialBlock({layout, title, description}: ProjectEditorialBlockProps) {
  if (!title && !description) return null;

  const heading = title && <h2>{title}</h2>;
  const paragraph = description && <p>{description}</p>;

  return (
    <div className={`project__editorial project__editorial--${layout} fadeInOut`}>
      {layout === "text" ? (
        <div className="column__2">
          <div className="col__left" aria-hidden="true" />
          <div className="col__right"><p>{description ?? title}</p></div>
        </div>
      ) : layout === "split" && heading && paragraph ? (
        <div className="column__2">
          <div className="col__left">{heading}</div>
          <div className="col__right">{paragraph}</div>
        </div>
      ) : (
        <div className="column__1">
          {heading}
          {paragraph}
        </div>
      )}
    </div>
  );
}
