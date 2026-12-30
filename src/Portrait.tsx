import { useEffect, useRef, useState } from "react";
import { profile } from "./content";
import { asset, picture, reduced, surface } from "./gl";
import lens from "./lens.frag?raw";

function start(
  wrap: HTMLDivElement,
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
) {
  let plane: ReturnType<typeof surface> = null;
  try {
    plane = surface(canvas, lens);
  } catch {
    /* the HTML layers remain available */
  }
  const [base, chrome] = images;
  plane?.texture(0, base);
  plane?.texture(1, chrome);
  let w = 0,
    h = 0,
    x = 0,
    y = 0,
    gx = 0,
    gy = 0,
    vx = 0,
    vy = 0,
    raf = 0,
    progress = 0,
    last = 0;
  let radius = 0,
    active = false,
    opened = false,
    disabled = false;
  function draw(t: number) {
    raf = 0;
    const dt = Math.min(2, Math.max(0.1, (t - last) / 16.67));
    last = t;
    const decay = Math.pow(0.57, dt);
    vx = (vx + (gx - x) * 0.135 * dt) * decay;
    vy = (vy + (gy - y) * 0.135 * dt) * decay;
    x += vx * dt;
    y += vy * dt;
    progress += (Number(opened) - progress) * (1 - Math.pow(0.86, dt));
    if (reduced.matches) {
      x = gx;
      y = gy;
      vx = vy = 0;
      progress = +opened;
    }
    if (plane && !disabled) {
      plane.set("center", x, y);
      plane.set("velocity", vx, vy);
      plane.set("expand", progress);
      plane.set("radius", radius);
      plane.draw();
      canvas.style.opacity = "1";
    } else {
      wrap.style.setProperty(
        "--lens",
        "circle(" + (radius + w * progress) + "px at " + x + "px " + y + "px)",
      );
    }
    if (
      Math.abs(gx - x) + Math.abs(gy - y) + Math.abs(vx) + Math.abs(vy) >
        0.05 ||
      Math.abs(+opened - progress) > 0.0005
    )
      request();
  }
  function request() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function home() {
    active = false;
    gx = w * 0.622;
    gy = h * 0.346;
    request();
  }
  function resize() {
    w = wrap.offsetWidth;
    h = wrap.offsetHeight;
    if (!w || !h) return;
    radius = h * 0.183;
    home();
    x = gx;
    y = gy;
    plane?.resize(w, h);
    request();
  }
  function track(e: PointerEvent) {
    const b = wrap.getBoundingClientRect(),
      a = e.clientX - b.left,
      c = e.clientY - b.top;
    if (e.pointerType === "mouse" && reduced.matches) return;
    if (
      Math.abs(a - w * 0.5) > h * (c > h * 0.66 ? 0.55 : 0.43) ||
      c < 0 ||
      c > h ||
      (e.target instanceof Element && e.target.closest("button,a"))
    ) {
      if (active) home();
      return;
    }
    active = true;
    gx = a;
    gy = c;
    request();
  }
  function end(e: PointerEvent) {
    if (e.pointerType !== "mouse") home();
  }
  function loss() {
    disabled = true;
    canvas.style.opacity = "0";
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(wrap);
  const zone = wrap.parentElement!;
  zone.addEventListener("pointermove", track);
  zone.addEventListener("pointerdown", track);
  zone.addEventListener("pointerleave", home);
  zone.addEventListener("pointerup", end);
  zone.addEventListener("pointercancel", home);
  canvas.addEventListener("webglcontextlost", loss);
  resize();
  return {
    switch(on: boolean) {
      opened = on;
      home();
    },
    dispose() {
      observer.disconnect();
      zone.removeEventListener("pointermove", track);
      zone.removeEventListener("pointerdown", track);
      zone.removeEventListener("pointerleave", home);
      zone.removeEventListener("pointerup", end);
      zone.removeEventListener("pointercancel", home);
      canvas.removeEventListener("webglcontextlost", loss);
      cancelAnimationFrame(raf);
      plane?.dispose();
    },
  };
}

export function Portrait() {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);
  const controller = useRef<ReturnType<typeof start> | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([picture(profile.photo), picture(profile.alternate)])
      .then((images) => {
        if (alive) {
          controller.current = start(box.current!, canvas.current!, images);
          controller.current.switch(box.current!.classList.contains("open"));
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
      controller.current?.dispose();
    };
  }, []);
  return (
    <>
      <div ref={box} className={"portrait" + (on ? " open" : "")}>
        <img
          src={asset(profile.photo)}
          alt="Денис у чорному капюшоні"
          fetchPriority="high"
        />
        <img src={asset(profile.alternate)} alt="" />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <button
        className="view"
        aria-pressed={on}
        onClick={() => {
          setOn(!on);
          controller.current?.switch(!on);
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <circle cx="9.4" cy="12" r="7.65" />
          <circle cx="14.6" cy="12" r="7.65" />
          <path
            d="M12 4.8Q2 12 12 19.2Q22 12 12 4.8"
            fill="currentColor"
            stroke="none"
          />
        </svg>
        {on ? "Повернути лінзу" : "Змінити вигляд"}
      </button>
    </>
  );
}
