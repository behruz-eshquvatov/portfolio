import { contact, profile, socials } from "@/data/portfolio";
import { ArrowUpRight, Phone } from "lucide-react";
import { BracketCta } from "../BracketCta/BracketCta";
import { FooterTransition } from "./FooterTransition";
import { VoxelCallHand } from "./VoxelCallHand";
import s from "./Footer.module.scss";
const { email, phone } = contact;
export function Footer() {
  return (
    <>
      <FooterTransition />
      <footer id="contact" className={s.footer}>
        <div className={s.contact}>
          <div className={s.contactText}>
            <h2>
              {contact.headline}
              <span>.</span>
            </h2>
            <div className={s.actions}>
              <BracketCta href={"mailto:" + email} label={email} />
              <BracketCta href={`tel:${phone.replace(/\s/g, "")}`} label={`Call ${phone}`} icon={<Phone size={15} aria-hidden="true" />} />
            </div>
          </div>
        </div>
        <VoxelCallHand />
        <div className={s.bottom}>
          <div className={s.socials}>
            {socials.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer">
                {label} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
          <span className={s.copyright}>
            © {contact.year} {profile.name}
          </span>
        </div>
      </footer>
    </>
  );
}
