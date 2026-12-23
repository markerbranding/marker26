"use client";

import {useLenis} from "@/app/globals/components/lenis/LenisProvider";
import AnimatedButton from "./AnimatedButton";

type Props = {
  label: string;
  targetId: string;
  className?: string;
};

export default function ScrollToButton({label, targetId, className}: Props) {
  const lenis = useLenis();

  return (
    <AnimatedButton
      label={label}
      className={className}
      href={`#${targetId}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const section = document.getElementById(targetId);
        if (!section) return;

        event.preventDefault();
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (lenis) {
          lenis.scrollTo(section, {immediate: reducedMotion});
        } else {
          section.scrollIntoView({behavior: reducedMotion ? "instant" : "smooth", block: "start"});
        }
      }}
    />
  );
}
