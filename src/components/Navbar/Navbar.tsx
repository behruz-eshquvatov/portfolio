"use client";

import { sitePath } from "@/sitePath";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { contact, navigation, profile, socials } from "@/data/portfolio";
import { Preloader } from "./Preloader";
import { scramble } from "../scramble";
import s from "./Navbar.module.scss";

const roles = ["Backend developer", "Frontend developer", "DevOps", "Full-stack developer"];

function Profession() {
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let role = 0;
    let cycle: number;
    let animation: number;

    function reset() {
      window.clearInterval(cycle);
      window.clearInterval(animation);
      setText(roles[role]);
      if (!motion.matches) return;

      cycle = window.setInterval(() => {
        role = (role + 1) % roles.length;
        const start = performance.now();
        animation = window.setInterval(() => {
          const progress = (performance.now() - start) / 460;
          setText(scramble(roles[role], progress));
          if (progress >= 1) window.clearInterval(animation);
        }, 40);
      }, 3800);
    }

    reset();
    motion.addEventListener("change", reset);
    return () => {
      motion.removeEventListener("change", reset);
      window.clearInterval(cycle);
      window.clearInterval(animation);
    };
  }, []);

  return (
    <span className={s.profession}>
      {profile.location}
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

function BrandText() {
  return (
    <>
      <span className={s.mark} aria-hidden="true">//</span>
      <span className={s.name}>{profile.name.split(" ").map(part => <span key={part}>{part}</span>)}</span>
    </>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#top" onClick={onClick} aria-label={profile.name + " — Home"} className={s.brand}>
      <BrandText />
    </a>
  );
}

function MenuIcon() {
  return (
    <span className={s.dots} aria-hidden="true"><i /><i /><i /><i /></span>
  );
}

export function Navbar() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const menuExit = useRef<Animation | null>(null);

  function closeForNavigation() {
    menuExit.current?.cancel();
    menuExit.current = null;
    menu.current?.close();
  }

  function dismissMenu() {
    const dialog = menu.current;
    if (!dialog?.open || menuExit.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }

    const currentClip = getComputedStyle(dialog).clipPath;
    const exit = dialog.animate(
      [{ clipPath: currentClip === "none" ? "inset(0)" : currentClip }, { clipPath: "inset(0 0 100%)" }],
      { duration: 320, easing: "ease-in-out", fill: "forwards" },
    );
    menuExit.current = exit;
    dialog.setAttribute("data-closing", "");
    exit.onfinish = () => {
      dialog.close();
      exit.cancel();
      menuExit.current = null;
    };
  }

  useEffect(() => {
    const bar = header.current!;
    const links = Array.from(bar.querySelectorAll<HTMLAnchorElement>("nav a"));
    const sections = links.map(link => document.getElementById(link.hash.slice(1))!);
    let frame = 0;

    function update() {
      frame = 0;
      const y = window.scrollY;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const offset = bar.getBoundingClientRect().height;
      const starts = sections.map(section => section.getBoundingClientRect().top + y - offset);
      // Short footers can reach the bottom of the viewport before reaching the header.
      const last = starts.length - 1;
      const intro = Math.min(1, Math.max(0, y / Math.max(1, starts[0])));
      bar.style.setProperty("--intro-progress", String(intro));
      starts[last] = Math.min(starts[last], max - sections[last].offsetHeight * 0.5);

      links.forEach((link, index) => {
        const start = starts[index];
        const end = starts[index + 1] ?? max;
        const fill = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
        link.style.setProperty("--fill", (fill * 100).toFixed(2) + "%");
        if (y >= start - 1 && (y < end - 1 || index === last)) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    [bar, document.body, ...sections].forEach(element => observer.observe(element));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <header className={s.nav} ref={header}>
      <Preloader><span className={s.brand}><BrandText /></span></Preloader>
      <Brand />
      <Profession />
      <nav aria-label="Main navigation">
        {navigation.map((item, index) => (
          <a key={item} href={"#" + item.toLowerCase()}>
            <span className={s.caption}>
              <span className={s.number} aria-hidden="true">0{index + 1}</span>
              {item}
            </span>
            <span className={s.fill} aria-hidden="true">
              <span className={s.number}>0{index + 1}</span>
              {item}
            </span>
          </a>
        ))}
      </nav>
      <button className={s.trigger} type="button" aria-haspopup="dialog" aria-label="Open menu"
        onClick={() => menu.current?.showModal()}>
        <MenuIcon />
      </button>
      <dialog className={s.menu} ref={menu} aria-label="Portfolio menu" data-lenis-prevent=""
        onClose={event => event.currentTarget.removeAttribute("data-closing")}
        onCancel={event => {
          event.preventDefault();
          dismissMenu();
        }}>
        <div className={s.menuBar}>
          <button type="button" aria-label="Close menu" onClick={dismissMenu}><MenuIcon /></button>
          <Brand onClick={closeForNavigation} />
          <span className={s.profession}>{profile.location}</span>
        </div>
        <div className={s.destinations}>
          {navigation.map(item => (
            <a key={item} href={"#" + item.toLowerCase()} onClick={closeForNavigation}>
              {item}<ArrowUpRight />
            </a>
          ))}
          <a href={sitePath("/resume/")}>View résumé<ArrowUpRight /></a>
        </div>
        <div className={s.secondary}>
          <div className={s.socials}>
            {socials.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer">{label} ↗</a>
            ))}
          </div>
          <a className={s.email} href={"mailto:" + contact.email}>
            Email me <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <div className={s.menuFoot}>
          <span>© {contact.year} {profile.name}</span>
          <a href="#top" onClick={closeForNavigation}>Back to top ↑</a>
        </div>
      </dialog>
    </header>
  );
}
