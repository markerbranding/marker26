// Retira el estado de espera antes de que GSAP lea los estilos finales.
export function prepareHeroIntro(root: HTMLElement) {
  const firstItem = root.querySelector("[data-hero-intro-item]");
  const styles = firstItem && getComputedStyle(firstItem);
  const fallbackShown = styles && styles.animationName === "hero-intro-fallback" && styles.opacity === "1";

  root.removeAttribute("data-hero-intro");

  return !fallbackShown && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
