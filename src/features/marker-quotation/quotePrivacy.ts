export function getQuotePrivacyPath(locale: string) {
  return `/${locale === "en" ? "en" : "es"}/legal/privacy`;
}

export function getQuotePrivacyUrl(locale: string) {
  return new URL(getQuotePrivacyPath(locale), "https://marker.com.mx").href;
}
