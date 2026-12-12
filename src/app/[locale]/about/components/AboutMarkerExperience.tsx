"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState
} from "react";

import {DrawSVGPlugin} from "gsap/DrawSVGPlugin";

import {useGsapCore} from "@/app/globals/lib/gsapClient";
import {useIsomorphicLayoutEffect} from "@/app/globals/hooks/useIsomorphicLayoutEffect";


type Props = {
  children: ReactNode;

  desktopFramesBase?: string;
  mobileFramesBase?: string;

  frameCount?: number;
  frameExtension?: string;
  framePadding?: number;

  desktopLastFrame?: number;
  mobileLastFrame?: number;

  desktopMovementScale?: number;
  mobileMovementScale?: number;

  markerTipX?: number;
  markerTipY?: number;
};


type MarkerAnchor = {
  y: number;
  x: number;
};


export default function AboutMarkerExperience({
  children,

  desktopFramesBase = "/about/marker/desktop/frame_",
  mobileFramesBase = desktopFramesBase,

  frameCount = 156,
  frameExtension = "webp",
  framePadding = 4,

  desktopLastFrame,
  mobileLastFrame,

  desktopMovementScale = 1,
  mobileMovementScale = 1,

  markerTipX = 0.492,
  markerTipY = 0.96
}: Props) {
  const inkPatternId = useId();

  /*
   * ==========================================
   * REFS
   * ==========================================
   */

  const rootRef =
    useRef<HTMLDivElement | null>(null);

  const svgRef =
    useRef<SVGSVGElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const markerRef =
    useRef<HTMLDivElement | null>(null);

  const guidePathRef =
    useRef<SVGPathElement | null>(null);

  const strokePathRef =
    useRef<SVGPathElement | null>(null);


  const framesRef =
    useRef<HTMLImageElement[]>([]);

  const currentFrameRef =
    useRef(-1);


  const [framesReady, setFramesReady] =
    useState(false);
  const [framesBase, setFramesBase] = useState<string>();


  const {gsap, ScrollTrigger} =
    useGsapCore();


  /*
   * ==========================================
   * FRAME PATH
   * ==========================================
   */

  const getFramePath = useCallback(
    (
      base: string,
      index: number
    ) => {

      const number =
        String(index).padStart(
          framePadding,
          "0"
        );


      return `${base}${number}.${frameExtension}`;
    },
    [
      framePadding,
      frameExtension
    ]
  );


  /*
   * ==========================================
   * DRAW FRAME
   * ==========================================
   */

  const drawFrame = useCallback(
    (index: number) => {

      const canvas =
        canvasRef.current;

      const image =
        framesRef.current[index];


      if (
        !canvas ||
        !image ||
        !image.complete
      ) {
        return;
      }


      const ctx =
        canvas.getContext("2d");


      if (!ctx) {
        return;
      }


      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );


      ctx.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );


      currentFrameRef.current =
        index;
    },
    []
  );


  /*
   * ==========================================
   * LOAD FRAMES
   * ==========================================
   */

  useEffect(() => {
    const responsiveLayout = window.matchMedia("(max-width: 1024px)");
    const updateFramesBase = () => {
      setFramesBase(responsiveLayout.matches ? mobileFramesBase : desktopFramesBase);
    };

    updateFramesBase();
    responsiveLayout.addEventListener("change", updateFramesBase);
    return () => responsiveLayout.removeEventListener("change", updateFramesBase);
  }, [desktopFramesBase, mobileFramesBase]);

  useEffect(() => {
    if (!framesBase) return;

    let cancelled = false;

    setFramesReady(false);
    framesRef.current = [];
    currentFrameRef.current = -1;

    const images:
      HTMLImageElement[] =
      new Array(frameCount);


    let loaded =
      0;


    const finishOne =
      () => {

        loaded++;


        if (
          loaded === frameCount &&
          !cancelled
        ) {

          framesRef.current =
            images;

          setFramesReady(true);
        }
      };


    for (
      let i = 0;
      i < frameCount;
      i++
    ) {

      const image =
        new Image();


      image.decoding =
        "async";


      image.src =
        getFramePath(
          framesBase,
          i + 1
        );


      image.onload =
        () => {

          if (cancelled) {
            return;
          }


          images[i] =
            image;


          /*
           * Primer frame inmediatamente.
           */

          if (i === 0) {

            framesRef.current[0] =
              image;


            const canvas =
              canvasRef.current;


            if (canvas) {

              canvas.width =
                image.naturalWidth;

              canvas.height =
                image.naturalHeight;


              drawFrame(0);
            }
          }


          finishOne();
        };


      image.onerror =
        () => {

          if (cancelled) {
            return;
          }


          console.warn(
            `No se pudo cargar el frame ${i + 1}`
          );


          finishOne();
        };
    }


    return () => {
      cancelled = true;
    };

  }, [
    framesBase,
    frameCount,
    getFramePath,
    drawFrame
  ]);


  /*
   * ==========================================
   * EXPERIENCE
   * ==========================================
   */

  useIsomorphicLayoutEffect(() => {

    if (
      !rootRef.current ||
      !svgRef.current ||
      !canvasRef.current ||
      !markerRef.current ||
      !guidePathRef.current ||
      !strokePathRef.current ||
      !framesReady
    ) {
      return;
    }


    const root =
      rootRef.current;

    const svg =
      svgRef.current;

    const canvas =
      canvasRef.current;

    const marker =
      markerRef.current;

    const sticky = marker.parentElement;
    if (!sticky) return;

    const heroMarkerStart = root.querySelector(".section__hero .col__right");

    const guidePath =
      guidePathRef.current;

    const strokePath =
      strokePathRef.current;


    gsap.registerPlugin(
      DrawSVGPlugin
    );


    const ctx =
      gsap.context(() => {

        /*
         * ======================================
         * CANVAS
         * ======================================
         */

        const firstFrame =
          framesRef.current[0];


        if (firstFrame) {

          canvas.width =
            firstFrame.naturalWidth;

          canvas.height =
            firstFrame.naturalHeight;

          root.style.setProperty(
            "--about-marker-height-ratio",
            String(firstFrame.naturalHeight / firstFrame.naturalWidth)
          );
        }


        drawFrame(0);


        /*
         * ======================================
         * RESPONSIVE
         * ======================================
         */

        const responsiveLayout = window.matchMedia("(max-width: 1024px)");


        let lastFrame = frameCount - 1;


        /*
         * ======================================
         * GEOMETRÍA ESTABLE
         * ======================================
         */

        let pathLength =
          0;

        let startY =
          0;

        let endY =
          0;

        let compactTipOffset = 0;
        let compactMarkerOffset = 0;

        /*
         * ======================================
         * BUILD PATH
         * ======================================
         *
         * IMPORTANTE:
         *
         * Ahora trabajamos directamente
         * en PÍXELES REALES.
         *
         * Si About mide:
         *
         * 1728 x 6000
         *
         * el viewBox también mide:
         *
         * 1728 x 6000
         *
         * No existe ninguna deformación.
         * ======================================
         */

        const buildStablePath =
          () => {

            const rootRect =
              root.getBoundingClientRect();

            const rootWidth =
              root.clientWidth;

            const rootHeight =
              root.offsetHeight;

            const viewportHeight =
              window.innerHeight;


            /*
             * ==================================
             * VIEWBOX = DIMENSIONES REALES
             * ==================================
             */

            svg.setAttribute(
              "viewBox",
              `0 0 ${rootWidth} ${rootHeight}`
            );


            /*
             * ==================================
             * START / END
             * ==================================
             */

            const compact = responsiveLayout.matches;
            const requestedLastFrame = compact ? mobileLastFrame : desktopLastFrame;
            lastFrame = gsap.utils.clamp(0, frameCount - 1, requestedLastFrame ?? frameCount - 1);
            const canvasRect = canvas.getBoundingClientRect();
            const centeredTipOffset =
              (sticky.clientHeight - canvasRect.height) / 2 + canvasRect.height * markerTipY;
            const heroStartY = compact && heroMarkerStart
              ? heroMarkerStart.getBoundingClientRect().top - rootRect.top + canvasRect.height * markerTipY
              : centeredTipOffset;

            compactTipOffset = Math.min(centeredTipOffset, heroStartY);
            compactMarkerOffset = compactTipOffset - centeredTipOffset;
            const tipViewportY = compact
              ? compactTipOffset
              : sticky.getBoundingClientRect().top + centeredTipOffset;


            startY =
              gsap.utils.clamp(
                0,
                rootHeight,
                compact ? heroStartY : tipViewportY
              );


            endY =
              gsap.utils.clamp(
                startY,
                rootHeight,
                (
                  rootHeight -
                  viewportHeight
                ) +
                  tipViewportY
              );


            /*
             * ==================================
             * ANCHORS
             * ==================================
             */

            const elements =
              Array.from(
                root.querySelectorAll<HTMLElement>(
                  "[data-marker-x]"
                )
              );


            const safeGutter = compact ? 8 : 24;
            const movementScale = compact ? mobileMovementScale : desktopMovementScale;
            const maxHorizontalTravel = Math.max(
              0,
              (rootWidth - canvasRect.width) / 2 - safeGutter
            );

            const getMarkerSide = (styles: CSSStyleDeclaration) => {
              const side = styles.getPropertyValue("--marker-side").trim();
              return side === "-1" ? -1 : side === "0" ? 0 : 1;
            };

            const rawAnchors: MarkerAnchor[] = elements.flatMap((element, index) => {
              const rect = element.getBoundingClientRect();
              const top = rect.top - rootRect.top;

              if (compact) {
                const styles = getComputedStyle(element);
                const side = getMarkerSide(styles);
                const x = side * maxHorizontalTravel * movementScale;
                const next = elements[index + 1];
                const changesSide = next && side !== getMarkerSide(getComputedStyle(next));
                const exitOffset = changesSide ? canvasRect.height * markerTipY : 0;

                // El giro empieza cuando el cuerpo del marcador ya salió del bloque.
                return [
                  { y: top + (parseFloat(styles.paddingTop) || 0), x },
                  { y: top + rect.height + exitOffset, x },
                ];
              }

              const rawX = Number(element.dataset.markerX ?? 0);
              const normalizedX = gsap.utils.clamp(-100, 100, Number.isFinite(rawX) ? rawX : 0);

              return [{
                y: top + rect.height / 2,
                x: (normalizedX / 100) * maxHorizontalTravel * movementScale,
              }];
            }).sort((a, b) => a.y - b.y);


            /*
             * ==================================
             * X INICIAL
             * ==================================
             */

            let startX =
              rawAnchors[0]?.x ??
              0;


            for (
              const anchor of rawAnchors
            ) {

              if (
                anchor.y <= startY
              ) {

                startX =
                  anchor.x;

              } else {

                break;
              }
            }


            /*
             * ==================================
             * PATH ANCHORS
             * ==================================
             */

            const anchors:
              MarkerAnchor[] =
              [
                {
                  y:
                    startY,

                  x:
                    startX
                }
              ];


            for (
              const anchor of rawAnchors
            ) {

              if (
                anchor.y > startY &&
                anchor.y < endY
              ) {

                anchors.push(
                  anchor
                );
              }
            }


            const endX =
              anchors[
                anchors.length - 1
              ]?.x ??
              startX;


            anchors.push({
              y:
                endY,

              x:
                endX
            });


            /*
             * ==================================
             * POINTS
             * ==================================
             *
             * YA NO CONVERTIMOS A 1000×1000.
             */

            const centerX =
              rootWidth / 2;


            const points =
              anchors.map(
                (anchor) => ({
                  x:
                    centerX +
                    anchor.x,

                  y:
                    anchor.y
                })
              );


            /*
             * ==================================
             * PATH
             * ==================================
             */

            let d =
              `
                M
                ${points[0].x}
                ${points[0].y}
              `;


            for (
              let i = 0;
              i <
              points.length - 1;
              i++
            ) {

              const current =
                points[i];

              const next =
                points[i + 1];


              const deltaY =
                next.y -
                current.y;


              const controlY1 =
                current.y +
                deltaY * 0.38;


              const controlY2 =
                next.y -
                deltaY * 0.38;


              d +=
                `
                  C
                  ${current.x}
                  ${controlY1}

                  ${next.x}
                  ${controlY2}

                  ${next.x}
                  ${next.y}
                `;
            }


            guidePath.setAttribute(
              "d",
              d
            );


            strokePath.setAttribute(
              "d",
              d
            );


            pathLength =
              guidePath.getTotalLength();
          };


        /*
         * Se construye UNA VEZ.
         */

        buildStablePath();


        /*
         * ======================================
         * DRAW INITIAL
         * ======================================
         */

        gsap.set(
          strokePath,
          {
            drawSVG:
              "0% 0%"
          }
        );


        /*
         * ======================================
         * GET LENGTH AT Y
         * ======================================
         *
         * Ahora targetY y point.y
         * están ambos en PÍXELES.
         */

        const getPathLengthAtY =
          (
            targetY: number
          ) => {

            let low =
              0;

            let high =
              pathLength;


            for (
              let i = 0;
              i < 24;
              i++
            ) {

              const middle =
                (
                  low +
                  high
                ) / 2;


              const point =
                guidePath.getPointAtLength(
                  middle
                );


              if (
                point.y <
                targetY
              ) {

                low =
                  middle;

              } else {

                high =
                  middle;
              }
            }


            return (
              low +
              high
            ) / 2;
          };


        /*
         * ======================================
         * RENDER
         * ======================================
         */

        const renderExperience =
          (
            scrollProgress: number
          ) => {

            const progress =
              gsap.utils.clamp(
                0,
                1,
                scrollProgress
              );


            /*
             * ==================================
             * 1. WEBP
             * ==================================
             */

            const frameIndex =
              Math.min(
                Math.round(
                  progress *
                    lastFrame
                ),
                lastFrame
              );


            if (
              frameIndex !==
              currentFrameRef.current
            ) {

              drawFrame(
                frameIndex
              );
            }


            /*
             * ==================================
             * 2. POSICIÓN FÍSICA DE LA PUNTA
             * ==================================
             */

            const canvasRect =
              canvas.getBoundingClientRect();

            const rootRect =
              root.getBoundingClientRect();


            const compact = responsiveLayout.matches;
            const tipViewportY = compact
              ? sticky.getBoundingClientRect().top + compactTipOffset
              : canvasRect.top + canvasRect.height * markerTipY;


            const tipInsideRootY =
              tipViewportY -
              rootRect.top;


            const currentY =
              gsap.utils.clamp(
                startY,
                endY,
                tipInsideRootY
              );


            /*
             * ==================================
             * 3. LONGITUD EXACTA
             * ==================================
             */

            const currentLength =
              getPathLengthAtY(
                currentY
              );


            const drawPercentage =
                pathLength > 0
                    ? (
                    currentLength /
                    pathLength
                    ) *
                    100
                    : 0;

            const hasStartedDrawing =
                drawPercentage > 0.05;

            /*
             * ==================================
             * 4. DrawSVG
             * ==================================
             */

            gsap.set(
                strokePath,
                {
                    drawSVG:
                    `0% ${drawPercentage}%`,

                    visibility:
                    hasStartedDrawing
                        ? "visible"
                        : "hidden"
                }
                );


            /*
             * ==================================
             * 5. CURRENT PATH POINT
             * ==================================
             */

            const pathPoint =
              guidePath.getPointAtLength(
                currentLength
              );


            /*
             * ==================================
             * 6. X DEL MARKER
             * ==================================
             *
             * pathPoint.x YA ESTÁ EN PX.
             */

            const pathOffsetFromCenter =
              pathPoint.x -
              root.clientWidth / 2;


            /*
             * ==================================
             * 7. OFFSET INTERNO DE PUNTA
             * ==================================
             */

            const markerTipOffsetX =
              canvasRect.width *
              (
                markerTipX -
                0.5
              );


            /*
             * ==================================
             * 8. MARKER
             * ==================================
             */

            gsap.set(
              marker,
              {
                x:
                  pathOffsetFromCenter -
                  markerTipOffsetX,
                y: compact ? compactMarkerOffset + Math.max(0, startY - tipInsideRootY) : 0,
                visibility: "visible"
              }
            );
          };


        /*
         * ======================================
         * SCROLLTRIGGER
         * ======================================
         */

        const st =
          ScrollTrigger.create({
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            invalidateOnRefresh: true,
            onRefresh(self) {
              /*
              * Reconstruimos las coordenadas
              * con las posiciones actuales.
              */

              buildStablePath();

              /*
              * Reiniciamos DrawSVG para que
              * recalcule la nueva longitud.
              */

              gsap.set(strokePath, {
                drawSVG: "0% 0%",
                visibility: "hidden"
              });

              /*
              * Volvemos a colocar el marcador
              * y el trazo en su posición actual.
              */

              renderExperience(self.progress);
            },

            onUpdate(self) {
              renderExperience(self.progress);
            }
          });


        /*
         * Initial state.
         */

        renderExperience(
          st.progress
        );


        /*
         * ======================================
         * REAL WINDOW RESIZE ONLY
         * ======================================
         */

        let resizeRAF =
          0;


        const handleResize =
          () => {

            cancelAnimationFrame(
              resizeRAF
            );


            resizeRAF =
              requestAnimationFrame(
                () => {

                  /*
                   * Únicamente en un resize
                   * real reconstruimos la
                   * geometría.
                   */

                  buildStablePath();


                  /*
                   * Reiniciamos el estado
                   * interno de DrawSVG sobre
                   * la nueva geometría.
                   */

                    gsap.set(
                        strokePath,
                        {
                            drawSVG: "0% 0%",
                            visibility: "hidden"
                        }
                    );


                  ScrollTrigger.refresh();


                  renderExperience(
                    st.progress
                  );
                }
              );
          };


        window.addEventListener(
          "resize",
          handleResize
        );



        /*
        * ======================================
        * OBSERVAR CAMBIOS EN ABOUT
        * ======================================
        */

        const resizeObserver =
          new ResizeObserver(() => {

            handleResize();

          });

        resizeObserver.observe(root);




        /*
         * ======================================
         * CLEANUP
         * ======================================
         */

        return () => {

          window.removeEventListener(
            "resize",
            handleResize
          );
          

          cancelAnimationFrame(
            resizeRAF
          );

          resizeObserver.disconnect();

          st.kill();
        };

      }, root);


    return () => {
      ctx.revert();
      root.style.removeProperty("--about-marker-height-ratio");
    };

  }, [
    gsap,
    ScrollTrigger,
    framesReady,
    frameCount,
    desktopLastFrame,
    mobileLastFrame,
    desktopMovementScale,
    mobileMovementScale,
    markerTipX,
    markerTipY,
    drawFrame
  ]);


  /*
   * ==========================================
   * JSX
   * ==========================================
   */

  return (
    <div
      ref={rootRef}
      className="about-marker-experience"
    >

      {/*
       * SVG
       *
       * El viewBox se establece dinámicamente
       * según las dimensiones REALES de About.
       */}

      <svg
        ref={svgRef}
        className="about-marker-experience__path"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={inkPatternId}
            patternUnits="userSpaceOnUse"
            width="13"
            height="17"
            patternTransform="rotate(17)"
          >
            <path
              fill="#b51e1e"
              fillRule="evenodd"
              d="M0 0h13v17H0z
                 M1 2.2l.7-.6.5 3-.7 1.1z
                 M5.5 1l.7.3-.2 2.1-.6-.3z
                 M9.7 3.4l.8.2-.6 3.8-.6-.6z
                 M3.3 7l.9-.3-.3 3.6-.8.5z
                 M7.3 7.8l.7-.6.2 2.4-.7.4z
                 M11.4 9.8l.7-.2-.5 2.8-.7.4z
                 M1.2 12.7l.6-.3.5 2.3-.8.7z
                 M5.8 12.4l.7-.2-.2 4-.7-.5z
                 M9 14.3l1-.6-.1 1.6-.8.4z"
            />
          </pattern>
        </defs>

        <path
          ref={guidePathRef}
          className="about-marker-experience__guide"
        />


        <path
          ref={strokePathRef}
          className="about-marker-experience__stroke"
          stroke={`url(#${inkPatternId}) #b51e1e`}
        />

      </svg>


      {/*
       * MARKER
       */}

      <div
        className="about-marker-experience__marker-layer"
        aria-hidden="true"
      >

        <div className="about-marker-experience__sticky">

          <div
            ref={markerRef}
            className="about-marker-experience__marker"
          >

            <canvas
              ref={canvasRef}
              className="about-marker-experience__canvas"
            />

          </div>

        </div>

      </div>


      {/*
       * CONTENT
       */}

      <div className="about-marker-experience__content">
        {children}
      </div>

    </div>
  );
}
