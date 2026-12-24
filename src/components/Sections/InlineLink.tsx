import type { ExternalLink } from "@/data/portfolio";
import s from "./InlineLink.module.scss";

export function InlineLink({ label, href }: ExternalLink) {
  return (
    <a className={s.link} href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
