import {pageMetadata} from "@/app/globals/lib/localizedMetadata";
import {publicPaths} from "@/app/globals/lib/siteSeo";
import "./page.scss";
import HubspotForm from "@/app/globals/components/forms/HubspotForm";
import PageBackgroundSetter from "@/app/globals/components/background/PageBackgroundSetter";
import HeroContact from "./components/HeroContact";
import {useTranslations} from "next-intl";
import GoogleMap from "@/app/globals/components/map/GoogleMap";
import Accordion, { type AccordionItem } from "@/app/globals/components/accordion/Accordion";
import ContactForm from "@/app/globals/components/forms/ContactForm";

export const generateMetadata = pageMetadata("contact", publicPaths.contact);

export default function ContactPageSection() {

  const t = useTranslations("Footer");
  const tc = useTranslations("Contact");
  const accordionItems = tc.raw("faq") as AccordionItem[];

  return (
    <main id="Contact">
      <PageBackgroundSetter color="var(--color-initial)" navMode="light" />
      <HeroContact />

      <section id="section__form" className="section__form">
        <div className="column__2">
          <div className="col__left">
            <div className="content__wrapper">
              <h2>
                {tc("titleContactData")}
              </h2>
              <ul role="list">
                <li>
                  <h3>{t("businessHours")}</h3>
                  <p>{t("time")}</p>
                </li>
                <li>
                  <h3>{t("phoneTitle")}</h3>
                  <a className="underline" href="#">{t("phoneCode")} {t("phone")}</a>
                </li>
                <li>
                  <h3>{t("emailTitle")}</h3>
                  <a className="underline" href="#">{t("email")}</a>
                </li>
                <li>
                  <h3>{t("officeTitle")}</h3>
                  <a className="underline" href="#" target="_blank">{t("address")}</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="col__right">
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="section__map">
        <div className="column__1">
          <GoogleMap
            lat={21.036468953204736}
            lng={-89.59254426409605}
            zoom={15}
            markerWidth={50}
            markerHeight={50}
            markerSrc="/icons/map/marker.svg"
          />
        </div>
      </section>
      
      <section className="section__faq">
        <div className="column__2">
          <div className="col__left">
            <div className="content__wrapper">
              <h3>{tc("faqSubtitle")}</h3>
              <h2>{tc("faqTitle")}</h2>
            </div>
          </div>
          <div className="col__right">
            <Accordion
              items={accordionItems}
              defaultOpenIndex={-1}
            />
          </div>
        </div>
      </section>

      

    </main>
  );
}