"use client";

import "./AnimatedButton.scss";
import Link from "next/link";
import type { CSSProperties, MouseEventHandler } from "react";
import Svg from "../img/Svg";

type AnimatedButtonProps = {
  label: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  as?: "link" | "button" | "a";
  target?: "_blank" | "_self";
};

function splitToSpans(text: string) {
  return text.split("").map((char, i) => {
    const glyph = char === " " ? "\u00A0" : char;

    return (
      <span
        key={i}
        className="char-mask"
        style={{ "--char-delay": `${i * 10}ms` } as CSSProperties}
      >
        <span className="char">
          {glyph}
          <span className="char__copy" aria-hidden="true">{glyph}</span>
        </span>
      </span>
    );
  });
}

export default function AnimatedButton({
  label,
  href,
  onClick,
  className = "",
  as = "link",
  target,
}: AnimatedButtonProps) {
  const sharedProps = {
    className: `btn btn--animated ${className}`,
    onClick,
  };

  const inner = (
    <span className="btn__text btn__text--top">
      {splitToSpans(label)}
    </span>
  );

  if (as === "button") return <button {...sharedProps}>{inner}</button>;
  if (as === "a") return <a {...sharedProps} href={href} target={target}>{inner}</a>;
  return <Link {...sharedProps} href={href ?? "#"} target={target}>
    {inner}
    <div className="icon__wrapper"><Svg variant="ArrowClassic" /></div>
  </Link>;
}
