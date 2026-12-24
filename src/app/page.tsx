import { Navbar } from "@/components/Navbar/Navbar";
import { LowerPortrait, VoxelPortrait } from "@/components/VoxelPortrait/VoxelPortrait";
import { PortraitSequence } from "@/components/VoxelPortrait/PortraitField";
import { Hero } from "@/components/Sections/Hero";
import { About } from "@/components/Sections/About";
import { Skills } from "@/components/Sections/Skills";
import { Projects } from "@/components/Sections/Projects";
import { Footer } from "@/components/Footer/Footer";
import { stack } from "@/data/portfolio";
import s from "./page.module.scss";

const technologies = stack.flatMap(group => group.items);

export default function Home() {
  return (
    <div id="top">
      <Navbar />
      <main className={s.main}>
        <div className={s.split}>
          <PortraitSequence>
            <VoxelPortrait />
            <div className={s.right}>
              <Hero />
              <LowerPortrait>
                <div className={s.ribbon} aria-hidden="true">
                  <div className={s.track}>
                    {[0, 1].map(copy => (
                      <div key={copy}>
                        {technologies.map(name => <span key={name}>{name}</span>)}
                      </div>
                    ))}
                  </div>
                </div>
              </LowerPortrait>
            </div>
          </PortraitSequence>
        </div>
        <About />
        <Skills />
        <Projects />
      </main>
      <Footer />
    </div>
  );
}
