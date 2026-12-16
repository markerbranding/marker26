export function getQuotePrivacyUrl() {
  try {
    const url = new URL(process.env.QUOTE_PRIVACY_URL ?? "");
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // The repository's referenced privacy page must be supplied before collecting information.
  }
  return undefined;
}
