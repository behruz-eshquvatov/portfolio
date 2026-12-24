import type { Project } from "@/data/portfolio";
import { ArrowUpRight } from "lucide-react";
import { BracketCta } from "../BracketCta/BracketCta";
import { MediaCaption } from "../MediaCaption/MediaCaption";
import { ProjectLogo } from "../ProjectLogo/ProjectLogo";
import { ProjectPreview } from "./ProjectPreview";
import { TechnologyBadges } from "../TechnologyBadges/TechnologyBadges";
import s from "./Projects.module.scss";

export function ProjectCard({ project, number }: { project: Project; number: number }) {
  const { title, category, summary, tags, notes, links, collaborators } = project;
  const preview = project.featured ?? project.preview;

  return (
    <div className={s.study}>
      <header>
        <div>
          {preview ? (
            <ProjectPreview image={preview.image} imageAlt={preview.imageAlt} />
          ) : (
            <div className={`${s.visual} ${s.logoVisual}`}>
              <ProjectLogo title={title} />
            </div>
          )}
          <MediaCaption number={number} label={title} detail={category} />
        </div>
        <p>{summary}</p>
      </header>
      {notes.length > 0 && <div className={s.notes}>
        <h4>My contributions</h4>
        {notes.map(({ heading, body, highlight }) => {
          const start = body.indexOf(highlight);
          return (
            <div key={heading}>
              <p>
                <strong className={s.noteLabel}>
                  <span aria-hidden="true">//</span>{" "}{heading}:
                </strong>
                {" "}
                {start < 0 ? body : (
                  <>
                    {body.slice(0, start)}
                    <mark>{highlight}</mark>
                    {body.slice(start + highlight.length)}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>
      }
      {collaborators && (
        <div className={s.collaborators}>
          <strong>Collaborators</strong>
          {collaborators.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.82 1.23.82.71 1.22 1.87.87 2.32.66.07-.51.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.76-3.65 3.96.29.25.54.74.54 1.49v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
              </svg>
              {label}
            </a>
          ))}
        </div>
      )}
      <footer>
        <div className={s.techStack}>
          <strong>Tech stack</strong>
          <TechnologyBadges items={tags} label="Project technologies" />
        </div>
        {links && (
          <div className={s.links}>
            {links.map(({ label, href }) => (
              <BracketCta
                key={href}
                href={href}
                label={label}
                accessibleLabel={`${title} – ${label}`}
                icon={<ArrowUpRight size={15} aria-hidden="true" />}
                newTab
              />
            ))}
          </div>
        )}
      </footer>
    </div>
  );
}
