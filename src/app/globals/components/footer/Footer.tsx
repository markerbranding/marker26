// src/app/globals/components/footer/Footer.tsx
"use client";

import {useRef} from "react";
import Link from "next/link";
import {useLocale, useTranslations} from "next-intl";

import "./Footer.scss";

import LogoPieMarker from "./Logo";
import Svg from "@/app/globals/components/img/Svg";
import NewsletterForm from "@/app/globals/components/forms/NewsletterForm";

import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";

export default function Footer() {
  const locale = useLocale();
  const t = useTranslations("Footer");

  const footerRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const footerInnerRef = useRef<HTMLDivElement | null>(null);

  const {gsap, ScrollTrigger} = useGsapCore();

  const basePath = `/${locale}`;

  useIsomorphicLayoutEffect(() => {
    if (!triggerRef.current || !footerInnerRef.current) return;
    if (!gsap || !ScrollTrigger) return;

    const trigger = triggerRef.current;
    const footerInner = footerInnerRef.current;

    const media = gsap.matchMedia();

    media.add("(min-width: 1024px)", () => {
      gsap.fromTo(
        footerInner,
        {
          y: 180
        },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger,
            start: "top bottom",
            end: () => {
              const footerHeight = footerRef.current?.offsetHeight || 0;
              const viewportHeight = window.innerHeight;
              const endPosition = viewportHeight - footerHeight;
              return `top ${endPosition}px`;
            },
            scrub: true,
            invalidateOnRefresh: true,
            // markers: true
          }
        }
      );
    });

    return () => media.revert();
  }, [gsap, ScrollTrigger]);

  return (
  <>
    <div
      ref={triggerRef}
      className="footer__reveal-trigger"
      aria-hidden="true"
    />

    <footer className="footer" ref={footerRef}>
      <div
        ref={footerInnerRef}
        className="footer__inner"
      >
      <div className="column__2 col__top">
        <div className="col__left">

          <LogoPieMarker />

          {/* <p className="footer__tagline">
            {t("tagline", {
              defaultValue:
                "Branding, marketing & web studio based in Mérida, México."
            })}
          </p>*/}

          <div className="newsletter">
            <h4>
              {t("newsletterTitle", {
                defaultValue: "Newsletter"
              })}
            </h4>

            <NewsletterForm />
          </div>

          <ul className="social__list" role="list">
            <li>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
              >
                <Svg variant="Instagram" />
              </a>
            </li>

            <li>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
              >
                <Svg variant="Facebook" />
              </a>
            </li>

            <li>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
              >
                <Svg variant="LinkedIn" />
              </a>
            </li>

            <li>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
              >
                <Svg variant="WhatsApp" />
              </a>
            </li>
          </ul>

        </div>

        <div className="col__right">
          <div className="listado">

            <div className="block">
              <h4>
                {t("navigationTitle", {
                  defaultValue: "Navigation"
                })}
              </h4>

              <ul className="footer__list" role="list">
                <li>
                  <Link href={basePath} className="underline">
                    {t("linkHome", {
                      defaultValue: "Home"
                    })}
                  </Link>
                </li>

                <li>
                  <Link href={`${basePath}/projects`} className="underline">
                    {t("linkProjects", {
                      defaultValue: "Projects"
                    })}
                  </Link>
                </li>
                {/* 
                <li>
                  <Link href={`${basePath}/services`} className="underline">
                    {t("linkServices", {
                      defaultValue: "Services"
                    })}
                  </Link>
                </li>
                */}
                <li>
                  <Link href={`${basePath}/about`} className="underline">
                    {t("linkAbout", {
                      defaultValue: "About"
                    })}
                  </Link>
                </li>
                {/* 
                <li>
                  <Link href={`${basePath}/blog`} className="underline">
                    {t("linkBlog", {
                      defaultValue: "Blog"
                    })}
                  </Link>
                </li>
                */}
                <li>
                  <Link href={`${basePath}/contact`} className="underline">
                    {t("linkContact", {
                      defaultValue: "Contact"
                    })}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="block">
              <h4>
                {t("servicesTitle", {
                  defaultValue: "Services"
                })}
              </h4>

              <ul className="footer__list" role="list">
                <li>
                  <Link
                  href={`${basePath}/services/branding`} style={{pointerEvents: "none"}}>
                    {t("linkBranding", {
                      defaultValue: "Branding"
                    })}
                  </Link>
                </li>

                <li>
                  <Link href={`${basePath}/services/identity`} style={{pointerEvents: "none"}}>
                    {t("linkIdentity", {
                      defaultValue: "Identity"
                    })}
                  </Link>
                </li>

                <li>
                  <Link href={`${basePath}/services/web`} style={{pointerEvents: "none"}}>
                    {t("linkWeb", {
                      defaultValue: "Web Development"
                    })}
                  </Link>
                </li>

                <li>
                  <Link href={`${basePath}/services/marketing`} style={{pointerEvents: "none"}}>
                    {t("linkMarketing", {
                      defaultValue: "Marketing digital"
                    })}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="block">
              <h4>
                {t("contactTitle", {
                  defaultValue: "Office"
                })}
              </h4>

              <ul className="footer__list" role="list">
                <li>
                  {t("time", {
                    defaultValue:
                      "Monday to Friday from 9:00 to 18:00 hrs."
                  })}
                </li>

                <li>
                  <a href="mailto:info@marker.com.mx" className="underline">
                    info@marker.com.mx
                  </a>
                </li>

                <li>
                  <a href="tel:+529993314062" className="underline">
                    +52 999 331 4062
                  </a>
                </li>

                <li>
                  {t("address", {
                    defaultValue:
                      "Periférico Norte. Calle 11 #306 x 12-A Santa Gertrudis Copó, C.P. 97305 Mérida, Yucatán. México."
                  })}
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      <div className="column__2 copyright">
        <div className="col__left">
          <p className="footer__copy">
            © {new Date().getFullYear()} Marker Branding.{" "}
            {t("rights", {
              defaultValue: "All rights reserved."
            })}
          </p>
        </div>

        <div className="col__right">
          <Link href={`${basePath}/legal/privacy`}>
            {t("privacy", {
              defaultValue: "Privacy Policy"
            })}
          </Link>

          <span>·</span>

          <Link href={`${basePath}/legal/terms`}>
            {t("terms", {
              defaultValue: "Terms & Conditions"
            })}
          </Link>
        </div>
      </div>
    </div>
    </footer>
  </>

);
}
