"use client";

import { projects, socials } from "@/data/portfolio";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { paintScrollHighlight, ScrollHighlight } from "@/components/ScrollHighlight/ScrollHighlight";
import { ProjectCard } from "./ProjectCard";
import { ProjectsOpening } from "./ProjectsOpening";
import { NoiseReveal } from "../NoiseReveal/NoiseReveal";
import { BracketCta } from "../BracketCta/BracketCta";
import s from "./Projects.module.scss";

const listedProjects = [
  ...projects.filter(project => project.featured),
  ...projects.filter(project => !project.featured && project.title !== "CareTrack MRMS"),
].map(project => ({
  ...project,
  id: `project-${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
}));
const github = socials.find(({ label }) => label === "GitHub");

function FeaturedProjects() {
  const navigation = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const clickedTitle = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const indexList = navigation.current!;
    const titles = Array.from(indexList.querySelectorAll("a"));
    const container = content.current!;
    const steps = Array.from(container.querySelectorAll<HTMLElement>("[data-project-step]"));
    const deck = container.querySelector<HTMLElement>("[data-project-deck]")!;
    const cards = Array.from(deck.querySelectorAll("article"));
    const viewports = Array.from(deck.querySelectorAll<HTMLElement>("[data-project-viewport]"));
    if (!cards.length) return;

    let frame = 0;
    let active = -1;
    let overflow: number[] = [];

    let swipeStart: Touch | null = null;

    function startSwipe(event: TouchEvent) {
      swipeStart = event.touches.length === 1 ? event.touches[0] : null;
    }

    function cancelSwipe() {
      swipeStart = null;
    }

    function finishSwipe(event: TouchEvent) {
      const start = swipeStart;
      swipeStart = null;
      const end = event.changedTouches[0];
      if (!start || event.touches.length || end.identifier !== start.identifier) return;

      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

      // Avoid activating a link under the finger after a swipe.
      if (event.cancelable) event.preventDefault();
      titles[active + (dx < 0 ? 1 : -1)]?.click();
    }

    function update() {
      frame = 0;
      const marker = parseFloat(getComputedStyle(deck).top) + 1;
      const bounds = steps.map(step => step.getBoundingClientRect());
      const current = Math.max(0, bounds.findLastIndex(step => step.top <= marker));
      const { top, height } = bounds[current];
      const distance = Math.max(0, marker - top);

      if (current !== active) {
        if (clickedTitle.current === titles[active]) {
          clickedTitle.current.removeAttribute("data-click-fill");
          clickedTitle.current = null;
        }
        deck.toggleAttribute("data-reverse", current < active);
        cards.forEach((card, index) => {
          card.inert = index !== current;
          card.toggleAttribute("data-outgoing", index === active);
          card.toggleAttribute("data-current", index === current);
          const title = titles[index];
          title.toggleAttribute("data-progress-active", index === current);
          title.toggleAttribute("data-sweeping", index === active);
          if (index === current) title.setAttribute("aria-current", "location");
          else title.removeAttribute("aria-current");
        });
        deck.toggleAttribute("data-transition", active !== -1);
        active = current;
        const title = titles[current].getBoundingClientRect();
        const list = indexList.getBoundingClientRect();
        indexList.scrollBy({
          left: title.left - list.left + (title.width - list.width) / 2,
          top: title.top < list.top ? title.top - list.top : Math.max(0, title.bottom - list.bottom),
        });
      }

      // Let tall projects pan through their details between two stationary holds.
      const hold = (height - overflow[current]) / 2;
      const pan = Math.min(overflow[current], Math.max(0, distance - hold));
      viewports[current].scrollTop = pan;
      paintScrollHighlight(titles[current], clickedTitle.current === titles[current] ? 1 : distance / height);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      const height = deck.clientHeight;
      overflow = viewports.map(viewport => Math.max(0, viewport.scrollHeight - height));
      steps.forEach((step, index) => {
        step.style.setProperty("--extra-travel", `${overflow[index]}px`);
      });
      container.style.setProperty("--deck-height", `${height}px`);
      schedule();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    resize.observe(deck);
    viewports.forEach(viewport => resize.observe(viewport.firstElementChild!));
    deck.addEventListener("touchstart", startSwipe, { passive: true });
    deck.addEventListener("touchcancel", cancelSwipe);
    deck.addEventListener("touchend", finishSwipe);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      deck.removeEventListener("touchstart", startSwipe);
      deck.removeEventListener("touchcancel", cancelSwipe);
      deck.removeEventListener("touchend", finishSwipe);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <ScrollHighlight className={s.featured}>
      <nav className={s.projectIndex} ref={navigation} aria-label="Selected project titles" data-lenis-prevent>
        {listedProjects.map(({ id, title }) => (
          <a key={id} className={s.projectTitle} href={`#${id}`}
            onClick={event => {
              // Use native anchor jumps so Lenis skips intervening project steps.
              event.stopPropagation();
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              clickedTitle.current?.removeAttribute("data-click-fill");
              clickedTitle.current = event.currentTarget;
              clickedTitle.current.setAttribute("data-click-fill", "");
              paintScrollHighlight(clickedTitle.current, 1);
            }}>
            <span data-progress-label="">{title}</span>
          </a>
        ))}
      </nav>
      <div className={s.projectPanels} ref={content}>
        <div className={s.projectSteps} aria-hidden="true">
          {listedProjects.map(({ id }) => <div key={id} id={id} data-project-step="" />)}
        </div>
        <div className={s.projectDeck} data-project-deck="">
          {listedProjects.map((project, index) => (
            <article key={project.id} className={s.featuredCard} aria-labelledby={`${project.id}-title`}>
              <h3 className={s.projectHeading} id={`${project.id}-title`}>{project.title}</h3>
              <div className={s.projectViewport} data-project-viewport="">
                <ProjectCard project={project} number={index + 1} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </ScrollHighlight>
  );
}

export function Projects() {
  return (
    <section id="projects" className={s.section} aria-labelledby="projects-title">
      <ProjectsOpening>
        <div className={s.intro}>
          <NoiseReveal
            as="p"
            className={s.introText}
            startAt={.94}
            text="I build web apps and the systems behind them. Here’s how I’ve tackled real problems, from making IELTS practice more useful to helping travelers plan trips across Uzbekistan."
          />
          {github && (
            <BracketCta href={`${github.href}?tab=repositories`} label="View all projects"
              accessibleLabel="View all projects on GitHub" newTab
              icon={<ArrowUpRight size={16} aria-hidden="true" />} />
          )}
        </div>
      </ProjectsOpening>
      <div className={s.inner}>
        <FeaturedProjects />
      </div>
    </section>
  );
}
