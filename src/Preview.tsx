import { useEffect, useRef } from "react";
import { surface, reduced, picture, asset } from "./gl";
import shader from "./preview.frag?raw";
import type { Project } from "./content";

export function shot(p: Project, mobile = false) {
  return (
    "projects/" +
    p.id +
    ((mobile && !p.format) || p.format === "phone" ? "-m" : "") +
    ".webp"
  );
}
export function Preview({
  project,
  open,
  direction,
}: {
  project: Project;
  open: () => void;
  direction: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef<{
    gl: ReturnType<typeof surface>;
    image?: HTMLImageElement;
  }>({ gl: null });
  const file = shot(project);
  useEffect(() => {
    const el = ref.current!,
      parent = el.parentElement!,
      data = state.current;
    function tilt(e: PointerEvent) {
      if (reduced.matches || e.pointerType === "touch") return;
      const r = parent.getBoundingClientRect();
      el.style.transform =
        "perspective(1200px) rotateY(" +
        ((e.clientX - r.left) / r.width - 0.5) * -7 +
        "deg) rotateX(" +
        ((e.clientY - r.top) / r.height - 0.5) * 7 +
        "deg)";
    }
    const leave = () => {
      el.style.transform = "";
    };
    const loss = () => {
      el.style.opacity = "0";
      data.gl = null;
    };
    const watch = new ResizeObserver(() => {
      const g = data.gl;
      if (!g || !data.image) return;
      g.resize(el.offsetWidth, el.offsetHeight);
      g.draw();
    });
    watch.observe(el);
    parent.addEventListener("pointermove", tilt);
    parent.addEventListener("pointerleave", leave);
    el.addEventListener("webglcontextlost", loss);
    return () => {
      watch.disconnect();
      el.removeEventListener("webglcontextlost", loss);
      parent.removeEventListener("pointermove", tilt);
      parent.removeEventListener("pointerleave", leave);
      data.gl?.dispose();
    };
  }, []);
  useEffect(() => {
    const el = ref.current!,
      data = state.current;
    let raf = 0,
      active = true;
    const watcher = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        watcher.disconnect();
        picture(file)
          .then((image) => {
            if (!active) return;
            if (reduced.matches) {
              el.style.opacity = "0";
              return;
            }
            const g = (data.gl ??= surface(el, shader));
            if (!g) return;
            const old = data.image ?? image;
            data.image = image;
            g.resize(el.offsetWidth, el.offsetHeight);
            g.texture(0, old);
            g.texture(1, image);
            g.set("oldRatio", old.naturalWidth / old.naturalHeight);
            g.set("newRatio", image.naturalWidth / image.naturalHeight);
            g.set("direction", direction);
            el.style.opacity = "1";
            const start = performance.now();
            function render(t: number) {
              const k = old === image ? 1 : Math.min((t - start) / 740, 1);
              g!.set("progress", k * k * (3 - 2 * k));
              g!.draw();
              if (k < 1) raf = requestAnimationFrame(render);
            }
            render(start);
          })
          .catch(() => {
            el.style.opacity = "0";
          });
      },
      { rootMargin: "75%" },
    );
    watcher.observe(el);
    return () => {
      watcher.disconnect();
      active = false;
      cancelAnimationFrame(raf);
    };
  }, [file, direction]);
  return (
    <button
      className="preview"
      onClick={open}
      aria-label={"Переглянути проєкт «" + project.name + "»"}
    >
      <img src={asset(file)} alt="" loading="lazy" />
      <canvas ref={ref} aria-hidden="true" />
    </button>
  );
}
