"use client";

import {useEffect} from "react";

type Props = {
  color: string;
  navMode?: "light" | "dark";
};

export default function PageBackgroundSetter({
  color,
  navMode
}: Props) {

  useEffect(() => {

    const root = document.documentElement;
    const body = document.body;

    /*
     * ======================================
     * BACKGROUND
     * ======================================
     */

    root.style.setProperty(
      "--page-bg-color",
      color
    );

    /*
     * ======================================
     * NAV MODE
     * ======================================
     */

    body.classList.remove(
      "light",
      "dark"
    );

    if (navMode) {
      body.classList.add(navMode);
    }

    /*
     * No restauramos el color anterior.
     *
     * Cada página establece su propio
     * color cuando se monta.
     */

  }, [color, navMode]);

  return null;
}