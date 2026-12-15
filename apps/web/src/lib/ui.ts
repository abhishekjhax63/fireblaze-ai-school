/**
 * Tiny external store for global UI state (the full-screen menu).
 *
 * Kept outside React so the header's toggle button and the overlay itself can
 * share one source of truth without a context provider re-rendering the whole
 * tree — the menu is the only thing that cares.
 */
let open = false;
const listeners = new Set<() => void>();

export const menuStore = {
  get: () => open,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  set(v: boolean) {
    if (open === v) return;
    open = v;
    listeners.forEach((l) => l());
  },
  toggle() {
    menuStore.set(!open);
  },
  server: () => false,
};

/** Lock document scroll while an overlay owns the screen. */
export function lockScroll(locked: boolean) {
  const el = document.documentElement;
  if (locked) el.style.setProperty("overflow", "hidden");
  else el.style.removeProperty("overflow");
}
