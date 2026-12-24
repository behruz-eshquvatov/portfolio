import { sitePath } from "@/sitePath";
import type { Metadata } from "next";
import { aboutLedger, contact, hero, profile, projects, socials, stack } from "@/data/portfolio";
import s from "./resume.module.scss";

export const metadata: Metadata = {
  title: `${profile.name} — Résumé`,
  description: `Experience, selected projects, and technical skills for ${profile.name}.`,
};

export default function Resume() {
  return (
    <main className={s.resume}>
      <nav className={s.actions} aria-label="Résumé actions">
        <a href={sitePath("/")}>← Portfolio</a>
        <a href={sitePath("/behruz-eshquvatov-resume-a4.pdf")} download="Behruz Eshquvatov - Resume A4.pdf">Download A4 PDF</a>
      </nav>
      <header className={s.header}>
        <h1>{profile.name}</h1>
        <p>{profile.focus} · {profile.location}</p>
        <ul className={s.contacts}>
          <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
          {socials.filter(({ label }) => label !== "Telegram").map(({ label, href }) => (
            <li key={label}><a href={href}>{label}</a></li>
          ))}
        </ul>
        <p>{hero.intro}</p>
        <p><strong>Languages</strong> · {profile.languages.map(({ name }) => name).join(", ")}</p>
      </header>

      {aboutLedger.map(({ category, entries }) => (
        <section className={s.section} key={category}>
          <h2>{category}</h2>
          <ul>
            {entries.map(({ role, organization, details }) => (
              <li className={s.entry} key={organization.href}>
                <span><strong>{role}</strong> · <a href={organization.href}>{organization.label}</a></span>
                <span>{details}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className={s.section}>
        <h2>Selected projects</h2>
        <ul>
          {projects.map(({ title, featured, links }) => {
            if (!featured) return null;
            const link = links?.find(({ label }) => label === "Live site") ?? links?.[0];
            return (
              <li key={title}>
                <strong>{link ? <a href={link.href}>{title}</a> : title}</strong>
                <p>{featured.contribution}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.section}>
        <h2>Technical skills</h2>
        <ul>
          {stack.map(({ label, items }) => (
            <li key={label}><strong>{label}</strong> · {items.join(", ")}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
