const projects = [
  {
    title: 'BRED Business Receipt Encoding and Documentation System',
    type: 'Java Swing desktop app',
    description:
      'Receipt, supplier, project, and construction records with local or Supabase storage.',
    repository:
      'https://github.com/Clarkisbred/BRED-Business-Receipt-Encoding-and-Documentation-System-System',
  },
  {
    title: 'EnrollmentSystem',
    type: 'Maven Java app',
    description: 'Enrollment project with MySQL and PDF dependencies.',
    repository: 'https://github.com/Clarkisbred/EnrollmentSystem',
  },
  {
    title: 'Store',
    type: 'Java Swing app',
    description: 'A Swing storefront with in-memory sample items.',
    repository: 'https://github.com/Clarkisbred/Store',
  },
  {
    title: 'Clarkisbred.github.io',
    type: 'Portfolio website',
    description: 'Open the live portfolio site in a new tab.',
    repository: 'https://github.com/Clarkisbred/Clarkisbred.github.io',
    website: 'https://clarkisbred.github.io/',
  },
  {
    title: 'breduck.github.io',
    type: 'Portfolio website',
    description: 'Open the live portfolio site in a new tab.',
    repository: 'https://github.com/Clarkisbred/breduck.github.io',
    website: 'https://breduck.github.io/',
  },
];

function ProjectSection() {
  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-title"
    >
      <div className="projects-content">
        <p className="section-label">Selected work</p>
        <h2 className="section-title" id="projects-title">
          Projects.
        </h2>
        <p className="projects-intro">
          The Java projects are desktop apps, so GitHub Pages cannot run them
          directly. These links open the original source or real live sites—no
          mock previews.
        </p>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.title}>
              <div className="project-topline">
                <span className="project-type">{project.type}</span>
                <span className="project-kind">
                  {project.website ? 'Live site' : 'Browser runtime needed'}
                </span>
              </div>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-description">{project.description}</p>
              <div className="project-actions">
                {project.website && (
                  <a
                    className="project-action project-action-primary"
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open live site <span aria-hidden="true">↗</span>
                  </a>
                )}
                <a
                  className={`project-action ${
                    project.website
                      ? 'project-action-secondary'
                      : 'project-action-primary'
                  }`}
                  href={project.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Original source <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectSection;
