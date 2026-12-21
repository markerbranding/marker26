import { useEffect } from "react";
import { useLenis } from "@/app/globals/components/lenis/LenisProvider";
import { useGsapCore } from "@/app/globals/lib/gsapClient";

export function useQuoteFooterMeasurements() {
  const lenis = useLenis();
  const { ScrollTrigger } = useGsapCore();

  useEffect(() => {
    const root = document.getElementById("MarkerQuotation");
    if (!root) return;
    const quote = root;

    let frame: number | undefined;
    let previousHeight: number | undefined;

    function schedule() {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        const height = quote.offsetHeight;
        if (height === previousHeight) return;
        previousHeight = height;
        lenis?.resize();
        ScrollTrigger?.getAll()
          .filter(({ trigger }) => trigger?.classList.contains("footer__reveal-trigger"))
          .forEach((trigger) => trigger.refresh());
      });
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(quote, { box: "border-box" });
    schedule();
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [lenis, ScrollTrigger]);
}
