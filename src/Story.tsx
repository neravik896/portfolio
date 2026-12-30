import { useEffect, useRef, useState } from "react";
import {
  siPython,
  siTypescript,
  siReact,
  siThreedotjs,
  siNodedotjs,
  siPostgresql,
  siTelegram,
} from "simple-icons";
import { Arrow, DK, num, Guard } from "./ui";
import { profile } from "./content";
import { Projects } from "./Projects";
import "./story.css";

function About() {
  const [current, setCurrent] = useState<number | null>(0);
  return (
    <section id="about" aria-labelledby="bio" className="about">
      <div className="overline mono">02 / 04</div>
      <h2 id="bio" data-reveal>
        Про мене
      </h2>
      <div className="about-grid">
        <p data-reveal>{profile.bio}</p>
        <div className="chapters">
          <svg
            aria-hidden="true"
            className="line"
            viewBox="0 0 100 400"
            preserveAspectRatio="none"
          >
            <path
              pathLength="1"
              fill="none"
              vectorEffect="non-scaling-stroke"
              stroke="currentColor"
              d="M100 1C-20 1 60 76 100 76C2 76 -54 167 100 167C10 167 28 286 100 286C5 286 -52 398 100 398"
            />
          </svg>
          {profile.chapters.map(([name, text], i) => (
            <div key={name} className="chapter" data-reveal>
              <h3>
                <button
                  aria-expanded={current === i}
                  aria-controls={"chapter" + i}
                  onClick={() => setCurrent(current === i ? null : i)}
                >
                  <span className="mono">{num(i + 1)}</span>
                  {name}
                  <i />
                </button>
              </h3>
              <div
                className="expand"
                id={"chapter" + i}
                aria-hidden={current !== i}
              >
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <ul className="tech" aria-label="Технології">
        {[
          siPython,
          siTypescript,
          siReact,
          siThreedotjs,
          siNodedotjs,
          siPostgresql,
          siTelegram,
        ].map((icon) => (
          <li key={icon.slug}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
              <path d={icon.path} />
            </svg>
            {icon.title}
          </li>
        ))}
      </ul>
    </section>
  );
}
function Contact() {
  const [copy, setCopy] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function email() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy("Скопійовано");
    } catch {
      setCopy(profile.email);
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy(""), 3200);
  }
  return (
    <section id="contact" className="contact" aria-labelledby="invite">
      <div className="overline mono">04 / 04</div>
      <div className="contact-art" aria-hidden="true">
        <img
          src={import.meta.env.BASE_URL + "mark.webp"}
          alt=""
          loading="lazy"
        />
      </div>
      <h2 id="invite" data-reveal>
        Створимо
        <br />
        <em>щось разом?</em>
      </h2>
      <div className="contact-links">
        <a href={profile.telegram} target="_blank" rel="noreferrer">
          Telegram <Arrow angle={-45} />
        </a>
        <a href={profile.github} target="_blank" rel="noreferrer">
          GitHub <Arrow angle={-45} />
        </a>
        <div>
          <a href={"mailto:" + profile.email}>
            Електронна пошта <Arrow angle={-45} />
          </a>
          <button aria-label="Скопіювати електронну адресу" onClick={email}>
            <svg
              width="19"
              height="21"
              viewBox="0 0 19 21"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <path d="M6 1h12v15H6Z M3 5H1v15h12v-2" />
            </svg>
          </button>
          <span role="status">{copy}</span>
        </div>
      </div>
      <footer>
        <a href="#home" className="brand" aria-label="Денис — головна">
          <DK />
        </a>
        <span>
          © {new Date().getFullYear()} {profile.name} — Усі права захищено.
        </span>
        <a href="#home">
          Нагору <Arrow angle={-90} />
        </a>
      </footer>
    </section>
  );
}
export function Story() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined,
      active = true;
    const watcher = new IntersectionObserver(
      (list) => {
        if (list.some((l) => l.isIntersecting)) {
          watcher.disconnect();
          import("./machine")
            .then((m) => {
              if (active) {
                stop = m.mount(track.current!);
              }
            })
            .catch(() => track.current?.classList.add("flat"));
        }
      },
      { rootMargin: "100% 0px" },
    );
    watcher.observe(track.current!);
    watcher.observe(document.querySelector(".contact-art")!);
    return () => {
      active = false;
      watcher.disconnect();
      stop?.();
    };
  }, []);
  return (
    <>
      <About />
      <div
        ref={track}
        className="sequence"
        aria-label="Механічна монограма DK"
        role="region"
      >
        <div className="stage">
          <div className="machine">
            <img
              alt=""
              loading="lazy"
              src={import.meta.env.BASE_URL + "assembly.webp"}
            />
          </div>
          <div aria-hidden="true" className="stage-label mono">
            DK <i /> <span>Механізм</span>
          </div>
          <div className="stage-track" aria-hidden="true">
            <i />
          </div>
          <p className="floating" aria-hidden="true">
            Від <em>ідеї</em>
            <br />
            до коду.
          </p>
          <a href="#projects" className="skip-scene">
            До проєктів <Arrow angle={90} />
          </a>
        </div>
      </div>
      <Guard fallback={<a href={profile.github}>Проєкти на GitHub</a>}>
        <Projects />
      </Guard>
      <Contact />
    </>
  );
}
