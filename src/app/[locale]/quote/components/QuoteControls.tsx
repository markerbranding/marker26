"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

export function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function Choice({ checked, onChange, children, name, disabled = false }: {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  name?: string;
  disabled?: boolean;
}) {
  return (
    <label className="quote__choice">
      <input type={name ? "radio" : "checkbox"} name={name} disabled={disabled} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

export function Quantity({ label, value, onChange, max = Number.MAX_SAFE_INTEGER }: {
  label: string;
  value: number | undefined;
  onChange: (value: number) => void;
  max?: number;
}) {
  const t = useTranslations("MarkerQuotation");
  const count = value ?? 0;
  return (
    <div className="quote__quantity" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="quote__stepper">
        <button type="button" aria-label={t("quantity.decrease", { label })} disabled={count === 0} onClick={() => onChange(count - 1)}>−</button>
        <output aria-live="polite">{count}</output>
        <button type="button" aria-label={t("quantity.increase", { label })} disabled={count >= max} onClick={() => onChange(count + 1)}>+</button>
      </div>
    </div>
  );
}

