import { useState, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { profile } from "./content";
import { Arrow, Guard, Header, Intro } from "./ui";
import { Portrait } from "./Portrait";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "lenis/dist/lenis.css";
import "./style.css";
import { Story } from "./Story";
import { useMotion } from "./motion";

function Hero() {
  return (
    <section id="home" className="hero" aria-label="Головна">
      <Portrait />
      <div className="identity">
        <div className="edition mono">
          <i />
          Портфоліо <span>/</span> {new Date().getFullYear()}
        </div>
        <h1 aria-label={profile.name}>
          {Array.from(profile.name.toUpperCase()).map((l, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{ animationDelay: i * 45 + "ms" }}
            >
              {l}
            </span>
          ))}
        </h1>
        <p className="role">
          {profile.role[0]}
          <br />
          <em>{profile.role[1]}</em>
        </p>
        <p className="blurb">
          {profile.intro[0]}
          <br />
          {profile.intro[1]}
        </p>
      </div>
      <a href="#about" className="scroll-down">
        <span className="circle magnetic">
          <Arrow angle={90} size={23} />
        </span>
        <span>Гортати вниз</span>
      </a>
      <div className="index mono" aria-hidden="true">
        01
        <i />
        04
      </div>
    </section>
  );
}
function App() {
  const [ready, setReady] = useState(false);
  const finish = useCallback(() => setReady(true), []);
  useMotion();
  return (
    <>
      {!ready && <Intro finish={finish} />}
      <div className={ready ? "site ready" : "site"} inert={!ready}>
        <Header />
        <main>
          <Hero />
          <Story />
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Guard
    fallback={
      <div className="error">
        Не вдалося завантажити портфоліо.{" "}
        <a href={profile.telegram}>Написати Денису</a>
      </div>
    }
  >
    <App />
  </Guard>,
);
