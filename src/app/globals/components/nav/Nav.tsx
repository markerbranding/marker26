"use client";

import "./Nav.scss";
import {useState, useEffect, useRef} from "react";
import {useLocale, useTranslations} from "next-intl";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import Logo from "@/app/globals/components/nav/Logo";
import Svg from "@/app/globals/components/img/Svg";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";
import AnimatedButton from "@/app/globals/components/buttons/AnimatedButton";

type Locale = "es" | "en";

const localeOptions: {
  value: Locale;
  label: string;
  flag: string;
}[] = [
  {
    value: "es",
    label: "ES",
    flag: "/icons/flags/mx.svg"
  },
  {
    value: "en",
    label: "EN",
    flag: "/icons/flags/us.svg"
  }
];

export default function Nav() {
  const t = useTranslations("Nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const lastScrollY = useRef(0);
  const langRef = useRef<HTMLDivElement | null>(null);
  const mobileLangRef = useRef<HTMLDivElement | null>(null);

  const basePath = `/${locale}`;

  const links = [
    {href: basePath, label: t("home")},
    {href: `${basePath}/projects`, label: t("projects")},
    //{href: `${basePath}/services`, label: t("services")},
    {href: `${basePath}/about`, label: t("about")},
    //{href: `${basePath}/blog`, label: t("blog")},
    {href: `${basePath}/contact`, label: t("contact")}
  ];

  const currentLocale =
    localeOptions.find((option) => option.value === locale) ??
    localeOptions[0];

  const closeMobileMenu = () => {
    setIsOpen(false);
    setIsLangOpen(false);
  };

  const changeLocale = (newLocale: Locale) => {
    if (newLocale === locale) {
      setIsLangOpen(false);
      return;
    }

    const segments = pathname.split("/");

    /*
     * pathname:
     * /es/projects
     *
     * split:
     * ["", "es", "projects"]
     */
    segments[1] = newLocale;

    const newPath = segments.join("/") || `/${newLocale}`;

    closeMobileMenu();

    router.push(newPath);
  };

  /*
   * Cerrar dropdown al hacer click fuera.
   */
  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !langRef.current?.contains(target) &&
        !mobileLangRef.current?.contains(target)
      ) {
        setIsLangOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, []);

  /*
   * Ocultar nav al bajar / mostrar al subir.
   */
  useEffect(() => {
    const handleScroll = () => {
      const scroller = document.scrollingElement ?? document.documentElement;
      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const current = Math.min(maxScroll, Math.max(0, window.scrollY));
      const diff = current - lastScrollY.current;

      if (isOpen || current < 80) {
        setIsHidden(false);
      } else if (diff > 5) {
        setIsHidden(true);
        setIsLangOpen(false);
      } else if (diff < -5) {
        setIsHidden(false);
      } else {
        return;
      }

      lastScrollY.current = current;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen]);

  return (
    <header
      className={`site__header ${
        isHidden && !isOpen ? "site__header--hidden" : ""
      }`}
    >
      <nav>
        {/* LOGO */}
        <div className="nav__brand">
          <Link
            href={basePath}
            className={`nav__logo ${isOpen ? "is-open" : ""}`}
          >
            <Logo />
          </Link>
        </div>

        {/* DESKTOP MENU */}
        <ul className="nav__menu nav__menu--desktop">
          {links.map((link) => {
            /*
             * Para projects, services, blog, etc.
             * también consideramos activa una ruta interna.
             *
             * Ej:
             * /es/projects/suhissa
             * sigue marcando Projects.
             */
            const isActive =
              link.href === basePath
                ? pathname === basePath
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);

            return (
              <li
                key={link.href}
                className={isActive ? "is-active" : ""}
              >
                <Link href={link.href}>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* LANG + CTA */}
        <div className="nav__lang__wrapper">
          <div
            className={`nav__lang-dropdown ${
              isLangOpen ? "is-open" : ""
            }`}
            ref={langRef}
          >
            {/* SELECTOR VISIBLE */}
            <button
              type="button"
              className="nav__lang-current"
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isLangOpen}
              aria-label="Cambiar idioma"
            >
              <span className="nav__lang-flag">
                <Image
                  src={currentLocale.flag}
                  {...blurPlaceholder(currentLocale.flag)}
                  alt=""
                  width={20}
                  height={20}
                />
              </span>

              <span className="nav__lang-label">
                {currentLocale.label}
              </span>

              <span className="nav__lang-chevron" />
            </button>

            {/* DROPDOWN */}
            <div
              className="nav__lang-options"
              role="listbox"
              aria-hidden={!isLangOpen}
            >
              {localeOptions
                .filter(
                  (option) => option.value !== locale
                )
                .map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="nav__lang-option"
                    onClick={() =>
                      changeLocale(option.value)
                    }
                  >
                    <span className="nav__lang-flag">
                      <Image
                        src={option.flag}
                        {...blurPlaceholder(option.flag)}
                        alt={option.label}
                        width={20}
                        height={20}
                      />
                    </span>

                    <span className="nav__lang-label">
                      {option.label}
                    </span>
                  </button>
                ))}
            </div>
          </div>
          <AnimatedButton label={t("quote")} href={`/${locale}/quote/`} className="btn__red" />
        </div>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          className={`nav__toggle ${
            isOpen ? "is-open" : ""
          }`}
          onClick={() => {
            if (isOpen) closeMobileMenu();
            else setIsOpen(true);
          }}
          aria-label={locale === "es"
            ? (isOpen ? "Cerrar menú" : "Abrir menú")
            : (isOpen ? "Close menu" : "Open menu")}
          aria-expanded={isOpen}
          aria-controls="nav-mobile-menu"
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>

        {/* MOBILE MENU */}
        <div
          id="nav-mobile-menu"
          className={`nav__menu-mobile ${
            isOpen ? "is-open" : ""
          }`}
        >
          <ul>
            {links.map((link) => {
              const isActive =
                link.href === basePath
                  ? pathname === basePath
                  : pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

              return (
                <li
                  key={link.href}
                  className={
                    isActive ? "is-active" : ""
                  }
                >
                  <Link
                    href={link.href}
                    onClick={closeMobileMenu}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* LANG MOBILE */}
          <div className="nav__mobile-footer">
            <div
              ref={mobileLangRef}
              className={`nav__lang-dropdown nav__lang-dropdown--mobile ${
                isOpen && isLangOpen ? "is-open" : ""
              }`}
            >
              <button
                type="button"
                className="nav__lang-current"
                aria-expanded={isOpen && isLangOpen}
                aria-controls="nav-mobile-language-options"
                onClick={() =>
                  setIsLangOpen((prev) => !prev)
                }
              >
                <span className="nav__lang-flag">
                  <Image
                    src={currentLocale.flag}
                    {...blurPlaceholder(currentLocale.flag)}
                    alt={currentLocale.label}
                    width={20}
                    height={20}
                  />
                </span>

                <span className="nav__lang-label">
                  {currentLocale.label}
                </span>

                <span className="nav__lang-chevron" />
              </button>

              <div
                id="nav-mobile-language-options"
                className="nav__lang-options"
                aria-hidden={!isOpen || !isLangOpen}
              >
                {localeOptions
                  .filter(
                    (option) =>
                      option.value !== locale
                  )
                  .map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className="nav__lang-option"
                      onClick={() =>
                        changeLocale(option.value)
                      }
                    >
                      <span className="nav__lang-flag">
                        <Image
                          src={option.flag}
                          {...blurPlaceholder(option.flag)}
                          alt={option.label}
                          width={20}
                          height={20}
                        />
                      </span>

                      <span className="nav__lang-label">
                        {option.label}
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            <Link
              href={`${basePath}/quote`}
              className="nav__cta nav__cta--mobile"
              onClick={closeMobileMenu}
            >
              {t("quote")}
              <Svg variant="ArrowClassic" />
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
