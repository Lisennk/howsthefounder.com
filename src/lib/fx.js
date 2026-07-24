// Animations are skipped when the page is loaded with ?nofx — used by
// automated layout checks, where background tabs never run rAF-driven
// transitions. Pass `:css="FX"` to any <Transition>.
export const FX =
  typeof window === "undefined" || !new URLSearchParams(window.location.search).has("nofx");
