"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";

import "./Accordion.scss";
import Svg from "@/app/globals/components/img/Svg";

export type AccordionItem = {
  id: number | string;
  header: string;
  content: string | string[];
  steps?: {title: string; description: string}[];
};

type Props = {
  items: AccordionItem[];
  className?: string;

  /*
   * Si quieres uno abierto al cargar.
   *
   * 0 = primero
   * 1 = segundo
   * -1 = ninguno
   */
  defaultOpenIndex?: number;

  /*
   * Si quieres impedir que todos
   * queden cerrados.
   */
  allowCollapse?: boolean;
};

export default function Accordion({
  items,
  className = "",
  defaultOpenIndex = 0,
  allowCollapse = true
}: Props) {
  const [openIndex, setOpenIndex] = useState(() => {
    if (!items.length) return -1;

    if (defaultOpenIndex < 0) {
      return -1;
    }

    return Math.min(
      Math.max(defaultOpenIndex, 0),
      items.length - 1
    );
  });

  /*
   * Si cambia la cantidad de items,
   * mantenemos un índice válido.
   */
  useEffect(() => {
    if (!items.length) {
      setOpenIndex(-1);
      return;
    }

    if (openIndex >= items.length) {
      setOpenIndex(0);
    }
  }, [items.length, openIndex]);

  const handleToggle = (index: number) => {
    setOpenIndex((previous) => {
      if (previous === index) {
        return allowCollapse
          ? -1
          : previous;
      }

      return index;
    });
  };

  return (
    <div
      className={`accordion ${className}`.trim()}
    >
      {items.map((item, index) => (
        <AccordionRow
          key={item.id}
          item={item}
          isOpen={index === openIndex}
          onToggle={() =>
            handleToggle(index)
          }
        />
      ))}
    </div>
  );
}

function AccordionRow({
  item,
  isOpen,
  onToggle
}: {
  item: AccordionItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const uid = useId();

  const panelId = useMemo(
    () =>
      `acc-panel-${uid}-${item.id}`,
    [uid, item.id]
  );

  const buttonId = useMemo(
    () =>
      `acc-btn-${uid}-${item.id}`,
    [uid, item.id]
  );

  const contentRef =
    useRef<HTMLDivElement | null>(null);

  const [height, setHeight] =
    useState(0);

  /*
   * Medimos el alto real para poder
   * animar max-height.
   */
  useEffect(() => {
    const element =
      contentRef.current;

    if (!element) return;

    const measure = () => {
      setHeight(
        element.scrollHeight
      );
    };

    measure();

    const resizeObserver =
      new ResizeObserver(
        measure
      );

    resizeObserver.observe(
      element
    );

    document.fonts?.ready
      ?.then(measure)
      .catch(() => {});

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const paragraphs =
    Array.isArray(item.content)
      ? item.content
      : [item.content];

  return (
    <div
      className={`accordion__item ${
        isOpen ? "is-open" : ""
      }`.trim()}
    >
      <button
        id={buttonId}
        type="button"
        className="accordion__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <h3>
          {item.header}
        </h3>

        <div
          className="accordion__icon"
          aria-hidden="true"
        >
          <Svg variant="plus" />
        </div>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="accordion__panel"
        style={{
          maxHeight: isOpen
            ? `${height}px`
            : "0px",

          opacity: isOpen
            ? 1
            : 0
        }}
      >
        <div
          ref={contentRef}
          className="accordion__content"
        >
          {paragraphs.map(
            (
              paragraph,
              index
            ) => (
              <p key={index}>
                {paragraph}
              </p>
            )
          )}
          {!!item.steps?.length && (
            <ol className="accordion__steps">
              {item.steps.map(({title, description}) => (
                <li key={title}>
                  <p>
                    <strong>{title}</strong>
                    {description}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}