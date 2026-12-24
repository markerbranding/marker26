import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import ServiceDetails from "../components/ServiceDetails";

export const generateMetadata = pageMetadata("marketing", publicPaths.marketing);

export default async function MarketingServicePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  return (
    <main id="ServiceMarketing">
      <PageBackgroundSetter color="var(--color-initial)" navMode="light" />
      <ServiceDetails locale={locale} service="marketing" />
    </main>
  );
}
