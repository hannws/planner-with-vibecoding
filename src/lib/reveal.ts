import { useEffect } from "react";

export const prefersReducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// One entrance per section, once. An IntersectionObserver marks `.reveal` elements with
// `data-seen`; the CSS hides nothing until <html data-reveal="observer"> is set, so a no-JS
// path and reduced motion both see the final state. View timelines are not used here: they
// leave full-page captures and back-navigation blank.
export function Reveals() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const html = document.documentElement;
    html.dataset.reveal = "observer";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.seen = "";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    const observe = () =>
      document.querySelectorAll(".reveal:not([data-seen])").forEach((el) => io.observe(el));
    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      delete html.dataset.reveal;
    };
  }, []);
  return null;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}
