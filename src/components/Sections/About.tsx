import { TechnologyBadges } from "@/components/TechnologyBadges/TechnologyBadges";
import Image from "next/image";
import { NoiseReveal, NoiseRevealWord } from "@/components/NoiseReveal/NoiseReveal";
import { aboutBio, education, experience, formatTimelineDate, profile, volunteering, type ExternalLink, type TimelineEntry } from "@/data/portfolio";
import { TimelineDates } from "./TimelineDates";
import { InlineLink } from "./InlineLink";
import { SectionTitle } from "./SectionTitle";
import s from "./About.module.scss";

function revealParts(parts: readonly (string | ExternalLink)[]) {
  return parts.flatMap<string | ExternalLink>(part =>
    typeof part === "string" ? part.split(/([ \t\n]+)/).filter(Boolean) : [part],
  ).map((part, index) => {
    if (typeof part === "string" && !part.trim()) return part;
    const label = typeof part === "string" ? part : part.label;
    return (
      <NoiseRevealWord key={index} text={label}>
        {typeof part === "string" ? undefined : <InlineLink {...part} />}
      </NoiseRevealWord>
    );
  });
}

function Timeline({ id, title, entries }: { id: string; title: string; entries: readonly TimelineEntry[] }) {
  return (
    <section id={id} className={`${s.group} ${s.timeline}`} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>{title}</h3>
      <ul>
        {entries.map(({ organization, role, image, description, context, location, skills = [], milestone, start, end }) => {
          const badges = milestone ? [milestone, ...skills] : skills;
          return (
            <li key={organization.href} data-timeline-entry>
              {image && (
                <div className={s.timelineImage}>
                  <Image src={image} alt={organization.label} fill sizes="(max-width: 699px) 100vw, (max-width: 1100px) 44vw, 55vw" quality={95} />
                </div>
              )}
              <span className={s.entryDates}>
                <time dateTime={start}>{formatTimelineDate(start)}</time>
                {" – "}
                {end ? <time dateTime={end}>{formatTimelineDate(end)}</time> : "Present"}
              </span>
              <div className={s.entryDetails}>
                <NoiseReveal as="p" className={`${s.statement} ${s.company}`}>
                  {revealParts([organization, ` //\u00a0${role}`])}
                </NoiseReveal>
                {(description || location) && (
                  <p className={s.description}>
                    {description}{location && ` I was based in ${location}.`}
                  </p>
                )}
                {context && <small>{context}</small>}
                {badges.length > 0 && (
                  <div className={s.experienceSkills}>
                    <TechnologyBadges items={badges} label={`Highlights from ${organization.label}`} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <TimelineDates periods={entries.map(({ start, end }) => ({
        start: formatTimelineDate(start),
        end: formatTimelineDate(end),
      }))} />
    </section>
  );
}

export function About() {
  return (
    <section id="about" className={s.about}>
      <div className={s.introduction}>
        <SectionTitle title="About me" />
        <div>
          <NoiseReveal as="p" className={s.statement}>
            {revealParts(aboutBio)}
          </NoiseReveal>
          <p className={s.languages}>I speak {new Intl.ListFormat("en").format(profile.languages.map(({ name }) => name))}.</p>
        </div>
      </div>
      <Timeline id="experience" title="Experience" entries={experience} />
      <Timeline id="education" title="Education" entries={education} />
      <Timeline id="volunteering" title="Volunteering" entries={volunteering} />
    </section>
  );
}
