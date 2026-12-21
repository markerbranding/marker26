"use client";

import {FormEvent, useState} from "react";
import Link from "next/link";
import {useLocale, useTranslations} from "next-intl";
import Svg from "@/app/globals/components/img/Svg";

type Props = {
  className?: string;
};

type Status =
  | "idle"
  | "loading"
  | "success"
  | "error";

export default function NewsletterForm({
  className = ""
}: Props) {
  const t = useTranslations("Newsletter");
  const locale = useLocale();
  const legal = useTranslations("Legal");

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorCode, setErrorCode] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (status === "loading") return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const rawEmail = formData.get("email");
    const website = formData.get("website");
    const consent = formData.get("consent") === "on";

    const cleanEmail =
      typeof rawEmail === "string"
        ? rawEmail.trim()
        : "";

    /*
     * Validación client básica.
     * El servidor vuelve a validar.
     */
    if (!cleanEmail) {
      setStatus("error");
      setErrorCode("EMAIL_REQUIRED");
      return;
    }

    if (!consent) {
      setStatus("error");
      setErrorCode("CONSENT_REQUIRED");
      return;
    }

    setStatus("loading");
    setErrorCode("");

    try {
      const response = await fetch(
        "/api/newsletter",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            email: cleanEmail,

            website:
              typeof website === "string"
                ? website
                : "",

            locale,

            consent
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");

        setErrorCode(
          data.code ??
            "UNKNOWN_ERROR"
        );

        return;
      }

      setStatus("success");
      setEmail("");

      form.reset();
    } catch {
      setStatus("error");
      setErrorCode(
        "UNKNOWN_ERROR"
      );
    }
  }

  const errorMessage = (() => {
    switch (errorCode) {
      case "EMAIL_REQUIRED":
        return t("errorRequired");

      case "EMAIL_INVALID":
        return t("errorInvalid");

      case "CONSENT_REQUIRED":
        return t("errorConsent");

      default:
        return t("errorGeneric");
    }
  })();

  return (
    <form
      className={`newsletter-form ${className}`}
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Honeypot */}
      <div
        className="honeypot"
        aria-hidden="true"
      >
        <label htmlFor="newsletter-website">
          Website
        </label>

        <input
          id="newsletter-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="newsletter-form__field">
        <label
          htmlFor="newsletter-email"
          className="sr-only"
        >
          {t("emailLabel")}
        </label>

        <div className="input__wrapper">
          <input
            id="newsletter-email"
            type="email"
            name="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);

              if (status === "error") {
                setStatus("idle");
                setErrorCode("");
              }
            }}
            autoComplete="email"
            inputMode="email"
            placeholder={t("emailPlaceholder")}
            aria-invalid={status === "error"}
            required
          />

          <button
            type="submit"
            disabled={status === "loading"}
            aria-label={t("submit")}
          >
            {status === "loading"
              ? t("loading")
              : t("submit")}

            <Svg variant="ArrowClassic" />
          </button>
        </div>
      </div>

      {/* Consentimiento */}
      <label className="newsletter-form__consent">
        <input
          type="checkbox"
          name="consent"
          required
          onChange={() => {
            if (
              status === "error" &&
              errorCode === "CONSENT_REQUIRED"
            ) {
              setStatus("idle");
              setErrorCode("");
            }
          }}
        />

        <span>
          {t("consent")}
        </span>
      </label>
      <Link href={`/${locale}/legal/privacy`} target="_blank" rel="noopener noreferrer">
        {legal("privacy.title")}
      </Link>

      <div
        className="newsletter-form__feedback"
        aria-live="polite"
      >
        {status === "success" && (
          <p className="newsletter-form__success">
            <Svg variant="Right" />
            {t("success")}
          </p>
        )}

        {status === "error" && (
          <p className="newsletter-form__error">
            <Svg variant="Wrong" />
            {errorMessage}
          </p>
        )}
      </div>

      <p className="newsletter-form__legal">
        {t("legal")}
      </p>
    </form>
  );
}