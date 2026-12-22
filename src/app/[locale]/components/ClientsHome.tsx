"use client";

import {useRef} from "react";
import {useTranslations} from "next-intl";
import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";
import { clients } from "@/app/globals/data/clients.data";
import Image from "next/image";
import { blurPlaceholder } from "@/app/globals/components/img/blurPlaceholders";

export default function ClientsHome() {
    const t = useTranslations("Clients");
    
    const rootRef = useRef<HTMLDivElement | null>(null);
    const bgRef = useRef<HTMLDivElement | null>(null);
    const h3Ref = useRef<HTMLHeadingElement | null>(null);
    const h2Ref = useRef<HTMLHeadingElement | null>(null);
    const {gsap} = useGsapCore();
  
    useIsomorphicLayoutEffect(() => {
        
        if (!rootRef.current) return;
  
        const ctx = gsap.context(() => {

            gsap.from(bgRef.current, {
                width: "0%",
                transformOrigin: "right",
                ease: "power4.out",
                scrollTrigger: {
                    trigger: rootRef.current,
                    start: "top 95%",
                    end: "top 55%",
                    scrub: true,
                }
            });
            }, rootRef);
        
    
            return () => ctx.revert();
        }, [gsap]);

  return (
    <section className="section__clients" ref={rootRef}>
        <div ref={bgRef} className="bg" />
        <div className="column__1 fadeInOut">
            <span ref={h3Ref} className="prefix">{t("clientsTitle")}</span>
            <h2 ref={h2Ref}>{t("clientsSubtitle")}</h2>
        </div>
        <div className="column__1">
            <ul className="listado fadeCards">
            {clients.map((item) => {
                const data = t.raw(`items.${item.key}`) as { company: string };

                return (
                    <li className="card client__card" key={item.key}>
                        <Image
                            src={item.logo}
                            {...blurPlaceholder(item.logo)}
                            alt={data.company}
                            width={100}
                            height={100}
                        />
                    </li>
                
                );
            })}
            </ul>
        </div>
    </section>
  );
}