import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced } from "./gl";
gsap.registerPlugin(ScrollTrigger);
export function useMotion() {
  useEffect(() => {
    let lenis: Lenis | undefined;
    const init = () => {
      lenis?.destroy();
      lenis = undefined;
      if (!reduced.matches)
        lenis = new Lenis({
          autoRaf: true,
          lerp: 0.115,
          anchors: { duration: 1.25 },
          stopInertiaOnNavigate: true,
        });
    };
    init();
    reduced.addEventListener("change", init);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      for (const el of document.querySelectorAll<HTMLElement>(
        "[data-reveal]",
      )) {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% -5% 100% -5%)", y: 28 },
          {
            clipPath: "inset(-10% -5% -12% -5%)",
            y: 0,
            duration: 0.84,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 97%", once: true },
          },
        );
      }
      gsap.fromTo(
        ".line path",
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".chapters",
            start: "top 85%",
            end: "bottom 78%",
            scrub: 0.45,
          },
        },
      );
      gsap.to(".portrait", {
        yPercent: 9,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      const refresh = () => ScrollTrigger.refresh();
      document.fonts.ready.then(refresh);
      document.addEventListener("transitionend", refreshGrid);
      function refreshGrid(e: TransitionEvent) {
        if (e.propertyName === "grid-template-rows") refresh();
      }
      return () => document.removeEventListener("transitionend", refreshGrid);
    });
    mm.add("(pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
      const cursor = document.createElement("div");
      cursor.className = "pointer";
      document.body.append(cursor);
      const x = gsap.quickTo(cursor, "x", {
        duration: 0.22,
        ease: "power3.out",
      });
      const y = gsap.quickTo(cursor, "y", {
        duration: 0.22,
        ease: "power3.out",
      });
      let last: HTMLElement | null = null;
      function move(e: PointerEvent) {
        if (!(e.target instanceof Element)) return;
        const target = e.target.closest<HTMLElement>("a,button");
        cursor.classList.toggle("hover", !!target);
        cursor.classList.toggle("on", !e.target.closest(".portrait,dialog"));
        x(e.clientX);
        y(e.clientY);
        if (target) {
          const box = target.getBoundingClientRect();
          target.style.setProperty(
            "--origin",
            e.clientX < box.left + box.width / 2 ? "left" : "right",
          );
        }
        const item = e.target.closest<HTMLElement>(".magnetic");
        if (last && item !== last)
          gsap.to(last, {
            x: 0,
            y: 0,
            duration: 0.55,
            ease: "elastic.out(1,.45)",
            overwrite: true,
          });
        if (item) {
          const b = item.getBoundingClientRect();
          gsap.to(item, {
            x: (e.clientX - b.left - b.width * 0.5) * 0.105,
            y: (e.clientY - b.top - b.height * 0.5) * 0.22,
            duration: 0.24,
            overwrite: true,
          });
        }
        last = item;
      }
      const hide = () => cursor.classList.remove("on");
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerleave", hide);
      return () => {
        cursor.remove();
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerleave", hide);
      };
    });
    return () => {
      mm.revert();
      lenis?.destroy();
      reduced.removeEventListener("change", init);
    };
  }, []);
}
