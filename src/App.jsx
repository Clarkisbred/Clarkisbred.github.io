import {
  Code2,
  Database,
  FileCode2,
  PanelsTopLeft,
  Server,
  Terminal,
} from 'lucide-react';
import ProjectShowcase from './ProjectShowcase.jsx';

const focusAreas = [
  {
    number: '01',
    name: 'Frontend & Backend',
    description: 'Building user interfaces and server-side systems.',
    Icon: Server,
  },
  {
    number: '02',
    name: 'Python',
    description: 'One of the languages I use for programming.',
    Icon: Terminal,
  },
  {
    number: '03',
    name: 'Java',
    description: 'Part of my Computer Science toolkit.',
    Icon: Code2,
  },
  {
    number: '04',
    name: 'SQL',
    description: 'Writing queries and working with data.',
    Icon: Database,
  },
  {
    number: '05',
    name: 'React',
    description: 'Building interactive web interfaces.',
    Icon: PanelsTopLeft,
  },
  {
    number: '06',
    name: 'HTML & CSS',
    description: 'Structuring and styling web pages.',
    Icon: FileCode2,
  },
];

function App() {
  return (
    <>
      <section id="about" aria-labelledby="about-title">
        <div className="about">
          <p className="section-label">About Clark · BreDuck</p>
          <div className="about-grid">
            <div className="about-visual">
              <img src="BreDuck.png" alt="BreDuck mascot" />
            </div>
            <div className="about-text">
              <h2 className="section-title" id="about-title">
                Computer Science
                <br />
                at Ateneo de Davao.
              </h2>
              <p>
                Hi, I’m Clark Hilario—aka BreDuck. I study Computer Science at
                Ateneo de Davao University and focus on frontend and backend
                development, databases, and web technologies.
              </p>
              <div className="resume-overview">
                <div className="resume-block">
                  <h3 className="resume-heading">Education</h3>
                  <ul className="resume-education">
                    <li>
                      <strong>Ateneo de Davao University</strong>
                      <span>Computer Science</span>
                    </li>
                    <li>
                      <strong>Colegio De San Ignacio</strong>
                    </li>
                  </ul>
                </div>
                <div className="resume-block">
                  <h3 className="resume-heading">Areas of focus</h3>
                  <ul className="resume-focus-list">
                    <li>Frontend and backend development</li>
                    <li>Databases and SQL</li>
                  </ul>
                </div>
              </div>
              <div className="resume-skills" aria-labelledby="resume-skills-title">
                <h3 className="resume-heading" id="resume-skills-title">
                  Technical toolkit
                </h3>
                <div className="portfolio-tags">
                  {['Python', 'SQL', 'Java', 'React', 'HTML', 'CSS'].map((skill) => (
                    <span className="tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="categories" aria-labelledby="focus-title">
        <div className="portfolio-focus">
          <p className="section-label">Computer Science</p>
          <h2 className="section-title" id="focus-title">
            Areas I work in.
          </h2>
          <div className="cat-grid">
            {focusAreas.map(({ number, name, description, Icon }) => (
              <article className="cat-card" key={number}>
                <span className="cat-num">{number}</span>
                <Icon className="cat-icon" size={25} strokeWidth={1.7} aria-hidden="true" />
                <h3 className="cat-name">{name}</h3>
                <p className="cat-desc">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ProjectShowcase />
    </>
  );
}

export default App;
