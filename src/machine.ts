import * as T from "three";
import { reduced } from "./gl";
import { construct } from "./sculpture";
import { studio } from "./metal";

function ramp(a: number, b: number, t: number) {
  const f = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
const PI = Math.PI;
export function mount(track: HTMLElement) {
  const holder = track.querySelector<HTMLElement>(".machine")!;
  const stage = holder.parentElement!;
  const type = track.querySelector<HTMLElement>(".floating")!;
  const footer = document.querySelector<HTMLElement>(".contact-art")!;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!context) {
    track.classList.add("flat");
    return () => {};
  }
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.89;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.03, 100);
  const model = construct();
  const env = studio();
  scene.environment = env;
  scene.environmentIntensity = 0.81;
  const key = new T.DirectionalLight(0xffffff, 1.55),
    rim = new T.DirectionalLight(0xffffff, 1.3);
  rim.position.set(-4, 2, -1);
  scene.add(
    model.root,
    key,
    rim,
    new T.HemisphereLight(0xffffff, 0x444444, 0.1),
  );
  let w = 0,
    h = 0,
    raf = 0,
    px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    quality = 1,
    stamp = 0,
    slow = 0,
    lost = false;
  function resize(el: HTMLElement) {
    w = el.clientWidth;
    h = el.clientHeight;
    const ratio =
      Math.min(1.8, devicePixelRatio, Math.sqrt(2400000 / (w * h))) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function tick(now: number) {
    raf = 0;
    if (lost) return;
    const b = track.getBoundingClientRect(),
      c = footer.getBoundingClientRect();
    const last = c.top < innerHeight && c.bottom > 0;
    if (!last && (b.top > innerHeight || b.bottom < 0)) return;
    const frame = last ? footer : holder;
    if (canvas.parentElement !== frame) {
      canvas.parentElement?.classList.remove("live");
      frame.append(canvas);
      resize(frame);
    }
    if (w !== frame.clientWidth || h !== frame.clientHeight) resize(frame);
    if (!w || !h) return;
    const delta = now - stamp;
    stamp = now;
    if (delta < 80 && delta > 27 && quality > 0.74) {
      if (++slow > 12) {
        quality *= 0.85;
        resize(frame);
        slow = 0;
      }
    } else if (delta < 21) slow = 0;
    px += (tx - px) * 0.135;
    py += (ty - py) * 0.135;
    const t = reduced.matches
      ? 0.5
      : Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - h)));
    const aspect = w / h;
    const initial = Math.max(10.3, 12.6 / aspect);
    if (last) {
      model.animate(0, 0, px * 0.034);
      model.root.position.set(0, 0, 0);
      model.root.rotation.set(0.24 + py * 0.3, -0.38 + px * 0.48, 0.03);
      camera.position.set(0, 0, Math.max(8.1, 11.6 / aspect));
      scene.environmentRotation.y = -0.92 + px * 0.72;
      key.position.set(-2 + px, 4, 3);
      key.intensity = 0.65;
    } else {
      const approach = ramp(0.025, 0.29, t),
        ex = ramp(0.21, 0.5, t),
        dive = ramp(0.59, 0.87, t),
        clear = ramp(0.84, 1, t);
      const dark = ramp(0.17, 0.49, t);
      const explode = ex * (1 - 0.69 * clear);
      const split = 0.35 * ex + 1.68 * ramp(0.52, 0.79, t) + 2.2 * clear;
      model.animate(explode, split, t);
      model.root.position.set(
        0.36 * ex * (1 - dive),
        -0.28 * ex * (1 - dive),
        0,
      );
      model.root.rotation.set(
        0.25 - 0.42 * ex + 0.31 * dive,
        -0.49 + 0.57 * approach + 0.73 * ex - 0.68 * dive,
        0.13 - 0.29 * ex + 0.18 * dive,
      );
      const distance = initial + 1.85 - approach * 2.9 + ex * 4.1;
      camera.position.set(
        0.19 * Math.sin(t * PI * 2),
        0.15 * ex,
        distance * (1 - dive) + dive * (1.07 - clear * 3.85),
      );
      scene.environmentRotation.y =
        -0.9 + approach * 2.1 + 2.15 * t + 0.42 * ex;
      key.position.set(5 - 10 * approach, 3 - 4 * ex, 3);
      key.intensity = 0.55 + 5.1 * Math.exp(-Math.pow((t - 0.16) * 24, 2));
      stage.style.backgroundColor =
        "rgb(" +
        [237, 237, 235].map((v) => Math.round(v + (5 - v) * dark)).join(",") +
        ")";
      stage.style.setProperty("--phase", String(t));
      type.style.opacity = String(
        ramp(0.635, 0.77, t) * (1 - ramp(0.88, 0.994, t)),
      );
      type.style.transform =
        "translate(-50%,-50%) scale(" +
        (0.74 + dive * 0.29 + clear * 0.31) +
        ")";
    }
    camera.lookAt(0, 0, Math.min(0, camera.position.z - 1));
    renderer.render(scene, camera);
    frame.classList.add("live");
    if (last && Math.abs(tx - px) + Math.abs(ty - py) > 0.001) schedule();
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function pointer(e: PointerEvent) {
    if (reduced.matches || e.pointerType === "touch") return;
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    schedule();
  }
  function loss() {
    lost = true;
    canvas.parentElement?.classList.remove("live");
  }
  function restore() {
    lost = false;
    schedule();
  }
  const watcher = new ResizeObserver(schedule);
  watcher.observe(holder);
  watcher.observe(footer);
  addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", schedule);
  footer.parentElement!.addEventListener("pointermove", pointer);
  canvas.addEventListener("webglcontextlost", loss);
  canvas.addEventListener("webglcontextrestored", restore);
  schedule();
  return () => {
    cancelAnimationFrame(raf);
    watcher.disconnect();
    removeEventListener("scroll", schedule);
    footer.parentElement!.removeEventListener("pointermove", pointer);
    reduced.removeEventListener("change", schedule);
    canvas.removeEventListener("webglcontextlost", loss);
    canvas.removeEventListener("webglcontextrestored", restore);
    const materials = new Set<T.Material>();
    model.root.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        if (obj instanceof T.InstancedMesh) obj.dispose();
        for (const m of [obj.material].flat()) materials.add(m);
      }
    });
    materials.forEach((m) => {
      if ("bumpMap" in m && m.bumpMap instanceof T.Texture) m.bumpMap.dispose();
      if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    });
    env.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
