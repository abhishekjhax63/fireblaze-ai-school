import type Lenis from "lenis";

/**
 * Single shared Lenis instance. Navigation (menu links, dock, footer) routes
 * every programmatic scroll through here so the smooth-scroll curve is obeyed
 * everywhere instead of falling back to the browser's native jump.
 */
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

export const getLenis = () => instance;

export type ScrollTarget = number | string | HTMLElement;

export function scrollToTarget(
  target: ScrollTarget,
  opts: { offset?: number; duration?: number; immediate?: boolean } = {},
) {
  const { offset = 0, duration = 1.15, immediate = false } = opts;

  if (instance) {
    instance.scrollTo(target as never, {
      offset,
      duration: immediate ? 0 : duration,
    });
    return;
  }

  if (typeof window === "undefined") return;

  const resolve = () => {
    if (typeof target === "number") return target;
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return 0;
    return el.getBoundingClientRect().top + window.scrollY;
  };

  window.scrollTo({ top: resolve() + offset, behavior: "smooth" });
}

/** Anchor handler for in-page links: `#some-id` or a section number. */
export const scrollToHash = (hash: string) => scrollToTarget(hash, { offset: 0 });
