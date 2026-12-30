import { useEffect, useRef, useState } from "react";
import {
  projects,
  profile,
  filters,
  categories,
  type Category,
  type Project,
} from "./content";
import { asset, reduced } from "./gl";
import { Preview, shot } from "./Preview";
import { Arrow, num } from "./ui";
import "./projects.css";

const total = projects.length;
function Case({ p }: { p: Project }) {
  return (
    <article className="case">
      <div className="overline mono">{p.type}</div>
      <h2>{p.name}</h2>
      <div className="case-layout">
        <div>
          <p>{p.details}</p>
          <div className="external">
            {p.site && (
              <a target="_blank" rel="noreferrer" href={p.site}>
                Відкрити сайт <Arrow angle={-45} />
              </a>
            )}
            {p.repo && (
              <a
                target="_blank"
                rel="noreferrer"
                href={profile.github + "/" + p.repo}
              >
                GitHub <Arrow angle={-45} />
              </a>
            )}
          </div>
        </div>
        <img src={asset(shot(p))} alt={"Знімок проєкту «" + p.name + "»"} />
      </div>
      <div className="case-info">
        {!p.format && (
          <img
            src={asset(shot(p, true))}
            alt="Мобільна версія"
            loading="lazy"
          />
        )}
        <div>
          <h3>Моя роль</h3>
          <p>{p.role}</p>
          <h3>Що реалізовано</h3>
          <ul>
            {p.features.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h3>Технології</h3>
          <p>{p.tech.join("  /  ")}</p>
        </div>
      </div>
    </article>
  );
}
function List({ choose }: { choose: (i: number) => void }) {
  const [tag, set] = useState<Category | "all">("all");
  return (
    <section className="list">
      <div className="overline mono">Архів робіт</div>
      <h2>Усі проєкти</h2>
      <div className="tags">
        <button aria-pressed={tag === "all"} onClick={() => set("all")}>
          Усі ({total})
        </button>
        {filters.map((f) => (
          <button key={f} aria-pressed={tag === f} onClick={() => set(f)}>
            {categories[f]}
          </button>
        ))}
      </div>
      {projects.map((p, i) =>
        tag === "all" || p.tags.includes(tag) ? (
          <button className="item" key={p.id} onClick={() => choose(i)}>
            <span className="mono">{num(i + 1)}</span>
            {p.name}
            <small>{p.type}</small>
            <Arrow angle={-45} />
          </button>
        ) : null,
      )}
    </section>
  );
}
export function Projects() {
  const region = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [{ i, dir }, set] = useState({ i: 0, dir: 1 }),
    [all, showList] = useState(false);
  const selected = projects[i];
  const clip = useRef("");
  const returnToList = useRef(false);
  const previousListScroll = useRef(0);
  function choose(index: number) {
    set(({ i }) => ({ i: (index + total) % total, dir: index >= i ? 1 : -1 }));
  }
  useEffect(() => {
    const root = region.current!;
    let prev = 0;
    const listen = () => {
      if (dialog.current?.open || reduced.matches) return;
      const b = root.getBoundingClientRect(),
        len = b.height - root.firstElementChild!.clientHeight;
      if (len <= 0 || b.bottom < 0 || b.top > innerHeight) return;
      const next = Math.max(0, Math.min(3, Math.round((-b.top / len) * 3)));
      if (next !== prev) {
        choose(next);
        prev = next;
      }
    };
    listen();
    addEventListener("scroll", listen, { passive: true });
    return () => removeEventListener("scroll", listen);
  }, []);
  function open(list = false) {
    const el = dialog.current!,
      box = region
        .current!.querySelector(list ? ".all" : ".preview")!
        .getBoundingClientRect();
    returnToList.current = list;
    clip.current =
      "inset(" +
      box.top +
      "px " +
      (innerWidth - box.right) +
      "px " +
      (innerHeight - box.bottom) +
      "px " +
      box.left +
      "px)";
    showList(list);
    el.showModal();
    el.scrollTop = 0;
    el.querySelector("button")?.focus({ preventScroll: true });
    if (!reduced.matches)
      el.animate(
        [{ clipPath: clip.current }, { clipPath: "inset(0px 0px 0px 0px)" }],
        { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
  }
  function close() {
    const el = dialog.current!;
    if (!el.open) return;
    if (reduced.matches) {
      el.close();
      return;
    }
    const anim = el.animate(
      [{ clipPath: "inset(0px 0px 0px 0px)" }, { clipPath: clip.current }],
      { duration: 310, easing: "cubic-bezier(.6,0,.6,1)" },
    );
    anim.onfinish = () => el.close();
  }
  function change(toList: boolean) {
    const el = dialog.current!;
    if (!toList) previousListScroll.current = el.scrollTop;
    showList(toList);
    requestAnimationFrame(() => {
      el.scrollTop = toList ? previousListScroll.current : 0;
      el.querySelector("button")?.focus({ preventScroll: true });
    });
  }
  return (
    <>
      <section
        ref={region}
        id="projects"
        className="projects"
        aria-label="Вибрані проєкти"
      >
        <div className="exhibit">
          <div className="project-top">
            <div>
              <div className="overline mono">03 / 04</div>
              <h2>Вибрані проєкти</h2>
            </div>
            <button className="all" onClick={() => open(true)}>
              <i />
              Усі роботи ({total})
            </button>
          </div>
          <div className="feature">
            <Preview project={selected} direction={dir} open={() => open()} />
            <div className="spec" aria-live="polite" key={selected.id}>
              <div className="count">
                <em>{num(i + 1)}</em>{" "}
                <span className="mono">/ {num(total)}</span>
              </div>
              <h3>{selected.name}</h3>
              <p>{selected.summary}</p>
              <button className="detail" onClick={() => open()}>
                Про проєкт <Arrow angle={-45} />
              </button>
            </div>
            <div className="pager">
              <button
                aria-label="Попередній проєкт"
                className="circle magnetic"
                onClick={() => choose(i - 1)}
              >
                <Arrow angle={180} />
              </button>
              <button
                aria-label="Наступний проєкт"
                className="circle magnetic"
                onClick={() => choose(i + 1)}
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </section>
      <dialog
        ref={dialog}
        className="study"
        aria-label={all ? "Усі проєкти" : selected.name}
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div className="study-buttons">
          <button className="close" aria-label="Закрити" onClick={close}>
            ×
          </button>
          {returnToList.current && !all && (
            <button className="back" onClick={() => change(true)}>
              <Arrow angle={180} /> Усі роботи
            </button>
          )}
        </div>
        {all ? (
          <List
            choose={(n) => {
              choose(n);
              change(false);
            }}
          />
        ) : (
          <Case p={selected} />
        )}
      </dialog>
    </>
  );
}
