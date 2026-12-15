type ProjectAboutProps = {
  label: string;
  aboutProject: readonly string[];
};

export default function ProjectAbout({label, aboutProject}: ProjectAboutProps) {
  if (!aboutProject.length) return null;

  return (
    <details className="project-about">
      <summary>
        {label}
        <span className="project-about__indicator" aria-hidden="true" />
      </summary>
      <div className="project-about__panel">
        <div className="project-about__body">
          {aboutProject.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </details>
  );
}
