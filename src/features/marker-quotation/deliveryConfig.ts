import { z } from "zod";

const email = z.email();

export function getQuoteDeliveryConfig(env: Readonly<Record<string, string | undefined>> = process.env) {
  if (env.QUOTE_PRIVACY_APPROVED !== "true") return undefined;
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.RESEND_FROM_EMAIL?.trim();
  const configuredRecipients = env.QUOTE_RECEIVER_EMAIL?.trim() || env.CONTACT_RECEIVER_EMAIL?.trim();
  const recipients = configuredRecipients?.split(",").map((address) => address.trim());

  return apiKey && from && recipients?.length && recipients.every((address) => email.safeParse(address).success)
    ? { apiKey, from, recipients }
    : undefined;
}

export function getQuoteFormPreview() {
  if (process.env.NODE_ENV !== "development") return undefined;
  const mode = process.env.QUOTE_FORM_PREVIEW;
  return mode === "success" || mode === "error" ? mode : undefined;
}
