import { sitePath } from "@/sitePath";
import { hero, profile } from "@/data/portfolio";
import { ArrowUpRight } from "lucide-react";
import { BracketCta } from "../BracketCta/BracketCta";
import s from "./Hero.module.scss";

export function Hero() {
  const [first, second, third] = hero.headline;

  return (
    <section className={s.hero} aria-labelledby="intro">
      <div className={s.top}>
        <span className={s.status}>{profile.status}</span>
        <div className={s.actions}>
          <BracketCta href={sitePath("/resume/")} label={hero.resumeCta} />
          <BracketCta href="#contact" label={hero.contactCta} icon={<ArrowUpRight size={15} aria-hidden="true" />} />
        </div>
      </div>
      <h1 id="intro">{first}<br />{second}<br />{third}</h1>
    </section>
  );
}
