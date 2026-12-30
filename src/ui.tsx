import { Component, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { profile } from "./content";
import { picture, reduced } from "./gl";

export class Guard extends Component<{
  children: ReactNode;
  fallback: ReactNode;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function DK() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 64" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M0 0H24Q54 0 54 32T24 64H0V23H16V50H23Q38 50 38 32T23 14H0Z"
      />
      <path d="M39 0H56V23L78 0H99L70 30L100 64H78L56 39V64H39Z" />
    </svg>
  );
}
export function Arrow({
  angle = 0,
  size = 20,
}: {
  angle?: number;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      style={{ transform: "rotate(" + angle + "deg)" }}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
    >
      <path d="M3 12h18m-8-8 8 8-8 8" />
    </svg>
  );
}
export const num = (n: number) => String(n).padStart(2, "0");
export function Intro({ finish }: { finish: () => void }) {
  const [count, set] = useState(0);
  useEffect(() => {
    if (reduced.matches || location.hash || scrollY > 0) {
      finish();
      return;
    }
    let alive = true,
      n = 0;
    const jobs = [
      picture(profile.photo),
      picture(profile.alternate),
      document.fonts.load('650 96px "Inter Tight Variable"', "ДЕНИС"),
      document.fonts.load(
        'italic 400 36px "Source Serif 4 Variable"',
        "інженер Python",
      ),
      document.fonts.load('500 15px "Inter Variable"', "Головна"),
    ];
    function loaded() {
      if (!alive) return;
      set(Math.round((++n / jobs.length) * 100));
      if (n === jobs.length) finish();
    }
    jobs.forEach((p) => p.then(loaded, loaded));
    return () => {
      alive = false;
    };
  }, [finish]);
  return (
    <div className="intro">
      <div>
        <DK />
        <span className="mono" role="status">
          {count}%
        </span>
      </div>
      <button onClick={finish}>
        Пропустити <Arrow />
      </button>
    </div>
  );
}
export const nav = [
  ["home", "Головна"],
  ["about", "Про мене"],
  ["projects", "Проєкти"],
  ["contact", "Контакти"],
];
export function Header() {
  const modal = useRef<HTMLDialogElement>(null),
    header = useRef<HTMLElement>(null);
  const [active, set] = useState("home");
  useEffect(() => {
    const sections = nav.map(([id]) => document.getElementById(id)!);
    let prev = scrollY,
      up = 0;
    function update() {
      const here = sections
        .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.48)
        .pop();
      if (here) set(here.id);
      header.current?.classList.toggle("scrolled", scrollY > 80);
      header.current?.classList.toggle(
        "dark",
        sections[2].getBoundingClientRect().top < innerHeight * 0.45,
      );
      if (scrollY >= prev) up = 0;
      else up += prev - scrollY;
      if (scrollY < 80 || up > 18) header.current?.classList.remove("away");
      else if (scrollY > prev && scrollY > 100)
        header.current?.classList.add("away");
      prev = scrollY;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  function links() {
    return nav.map(([id, label]) => (
      <a
        key={id}
        href={"#" + id}
        aria-current={active === id ? "location" : undefined}
        onClick={() => modal.current?.close()}
      >
        {label}
      </a>
    ));
  }
  return (
    <>
      <header ref={header}>
        <a className="brand" aria-label="Денис — головна" href="#home">
          <DK />
        </a>
        <nav aria-label="Основна навігація">{links()}</nav>
        <a
          className="pill magnetic"
          target="_blank"
          rel="noreferrer"
          href={profile.telegram}
        >
          Написати мені <Arrow angle={-45} size={18} />
        </a>
        <button
          className="hamb"
          onClick={() => modal.current?.showModal()}
          aria-label="Відкрити меню"
        >
          <i />
          <i />
        </button>
      </header>
      <dialog className="menu" ref={modal} aria-label="Меню" data-lenis-prevent>
        <button
          className="close"
          aria-label="Закрити меню"
          onClick={() => modal.current?.close()}
        >
          ×
        </button>
        <DK />
        <nav>{links()}</nav>
        <a
          className="menu-tg"
          href={profile.telegram}
          target="_blank"
          rel="noreferrer"
        >
          Telegram <Arrow angle={-45} />
        </a>
      </dialog>
    </>
  );
}
