"use client";

import { FormEvent, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { budgetsByService, contactServices, type ServiceKey } from "@/app/globals/data/contactForm.data";
import Svg from "../img/Svg";

type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";

type Props = {
  className?: string;
};

export default function ContactForm({
  className = ""
}: Props) {
  const t = useTranslations("ContactForm");
  const locale = useLocale();

  const [service, setService] =
    useState<ServiceKey | "">("");

  const [status, setStatus] =
    useState<Status>("idle");

  const [errorMessage, setErrorMessage] =
    useState("");

  const budgetOptions = useMemo(() => {
    if (!service) return [];

    return budgetsByService[service];
  }, [service]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (status === "loading") return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const privacy =
      formData.get("privacy") === "on";

    if (!privacy) {
      setStatus("error");
      setErrorMessage(
        t("errors.privacy")
      );
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    const payload = {
      name: formData.get("name"),
      lastName: formData.get("lastName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      city: formData.get("city"),
      company: formData.get("company"),
      service: formData.get("service"),
      budget: formData.get("budget"),
      comments: formData.get("comments"),

      // Honeypot
      website: formData.get("website"),

      privacy,
      locale
    };

    try {
      const response = await fetch(
        "/api/contact",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ??
            t("errors.generic")
        );
      }

      setStatus("success");

      form.reset();
      setService("");
    } catch (error) {
      setStatus("error");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : t("errors.generic")
      );
    }
  }

  return (
    <form
      className={`contact-form ${className}`}
      onSubmit={handleSubmit}
    >
      {/* HONEYPOT */}
      <div
        className="honeypot"
        aria-hidden="true"
      >
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      <label>
        {t("fields.name")}
        <input
          type="text"
          name="name"
          required
        />
      </label>

      <label>
        {t("fields.lastName")}
        <input
          type="text"
          name="lastName"
          required
        />
      </label>

      <label>
        {t("fields.phone")}
        <input
          type="tel"
          name="phone"
          required
        />
      </label>

      <label>
        {t("fields.email")}
        <input
          type="email"
          name="email"
          required
        />
      </label>

      <label>
        {t("fields.city")}
        <input
          type="text"
          name="city"
        />
      </label>

      <label>
        {t("fields.company")}
        <input
          type="text"
          name="company"
        />
      </label>

      {/* SERVICIO */}
      <label>
        {t("fields.service")}

        <select
          name="service"
          value={service}
          required
          onChange={(event) => {
            setService(
              event.target
                .value as ServiceKey
            );
          }}
        >
          <option value="">
            {t("select")}
          </option>

          {contactServices.map(
            (item) => (
              <option
                key={item.key}
                value={item.key}
              >
                {t(
                  `services.${item.labelKey}`
                )}
              </option>
            )
          )}
        </select>
      </label>

      {/* PRESUPUESTO */}
      <label>
        {t("fields.budget")}

        <select
          name="budget"
          required
          disabled={!service}
          defaultValue=""
          key={service}
        >
          <option value="">
            {service
              ? t("selectBudget")
              : t(
                  "selectServiceFirst"
                )}
          </option>

          {budgetOptions.map(
            (budget) => (
              <option
                key={budget}
                value={budget}
              >
                {t(
                  `budgets.${budget}`
                )}
              </option>
            )
          )}
        </select>
      </label>

      {/* COMENTARIOS */}
      <label className="contact-form__comments">
        {t("fields.comments")}

        <textarea
          name="comments"
          rows={6}
          required
        />
      </label>

      {/* PRIVACIDAD */}
      <label className="contact-form__privacy">
        <input
          type="checkbox"
          name="privacy"
          required
        />

        <span>
          {t("privacy.before")}{" "}
          <Link
            className="underline"
            href={`/${locale}/legal/privacy`}
          >
            {t("privacy.link")}
          </Link>
          .
        </span>
      </label>

      {/* FEEDBACK */}
      <div
        className="contact-form__feedback"
        aria-live="polite"
      >
        {status === "success" && (
          <p className="form-success">
            {t("success")}
          </p>
        )}

        {status === "error" && (
          <p className="form-error">
            {errorMessage}
          </p>
        )}
      </div>

      <button
        type="submit"
        className="btn"
        disabled={
          status === "loading"
        }
      >
        {status === "loading"
          ? t("sending")
          : t("submit")}
          <div className="icon__wrapper"><Svg variant="ArrowClassic" /></div>
      </button>
    </form>
  );
}