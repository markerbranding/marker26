"use client";

import {
  ReactNode,
  useEffect,
  useRef,
  useState,
  createContext,
  useContext
} from "react";
import Lenis from "@studio-freight/lenis";

type LenisProviderProps = {
  children: ReactNode;
};

// Contexto para compartir la instancia de Lenis
const LenisContext = createContext<Lenis | null>(null);

// Hook para consumirla en cualquier componente cliente
export function useLenis() {
  return useContext(LenisContext);
}

export default function LenisProvider({children}: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);

  // Estado para forzar re-render cuando creamos / destruimos Lenis
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const desktopPointer = window.matchMedia("(width > 1024px) and (pointer: fine)");

    function startLenis() {
      if (lenisRef.current) return; // Ya está activo

      const instance = new Lenis({
        lerp: 0.1,
        duration: 1.2,
        wheelMultiplier: 1,
        touchMultiplier: 1,
        smoothWheel: true
      });

      lenisRef.current = instance;
      setLenis(instance);

      const raf = (time: number) => {
        instance.raf(time);
        rafRef.current = requestAnimationFrame(raf);
      };

      rafRef.current = requestAnimationFrame(raf);
    }

    function stopLenis() {
      if (!lenisRef.current) return; // Ya está apagado

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      lenisRef.current.destroy();
      lenisRef.current = null;
      rafRef.current = null;
      setLenis(null);
    }

    function syncLenis() {
      if (desktopPointer.matches) {
        startLenis();
      } else {
        stopLenis();
      }
    }

    syncLenis();
    desktopPointer.addEventListener("change", syncLenis);

    return () => {
      desktopPointer.removeEventListener("change", syncLenis);
      stopLenis();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
