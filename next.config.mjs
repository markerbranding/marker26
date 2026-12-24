import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.MARKER_LEGACY_REDIRECTS === "true" ? {
    skipTrailingSlashRedirect: true,
    async redirects() {
      return [{
        source: "/:path+/",
        destination: "/:path+",
        permanent: true,
        missing: [{type: "host", value: "(?:www\\.)?marker\\.com\\.mx"}],
      }];
    },
  } : {}),
  images: {
    qualities: [75, 82],
  },
};

export default withNextIntl(nextConfig);
