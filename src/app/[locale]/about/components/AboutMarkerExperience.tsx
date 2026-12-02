"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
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
  mobileFramesBase = "/about/marker/mobile/frame_",

  frameCount = 156,
  frameExtension = "webp",
  framePadding = 4,

  desktopLastFrame,
  mobileLastFrame,

  desktopMovementScale = 1,
  mobileMovementScale = 0.5,

  markerTipX = 0.492,
  markerTipY = 0.96
}: Props) {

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

    let cancelled =
      false;


    setFramesReady(false);

    framesRef.current = [];
    currentFrameRef.current = -1;


    const mobile =
      window.innerWidth <= 1024;


    const base =
      mobile
        ? mobileFramesBase
        : desktopFramesBase;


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
          base,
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
    desktopFramesBase,
    mobileFramesBase,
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
        }


        drawFrame(0);


        /*
         * ======================================
         * RESPONSIVE
         * ======================================
         */

        const mobile =
          window.innerWidth <= 1024;


        const requestedLastFrame =
          mobile
            ? (
              mobileLastFrame ??
              frameCount - 1
            )
            : (
              desktopLastFrame ??
              frameCount - 1
            );


        const lastFrame =
          gsap.utils.clamp(
            0,
            frameCount - 1,
            requestedLastFrame
          );


        const movementScale =
          mobile
            ? mobileMovementScale
            : desktopMovementScale;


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


        /*
         * ======================================
         * PUNTA EN VIEWPORT
         * ======================================
         */

        const getMarkerTipViewportY =
          () => {

            const rect =
              canvas.getBoundingClientRect();


            return (
              rect.top +
              rect.height *
                markerTipY
            );
          };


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

            const tipViewportY =
              getMarkerTipViewportY();


            startY =
              gsap.utils.clamp(
                0,
                rootHeight,
                tipViewportY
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


            const canvasRect = canvas.getBoundingClientRect();
            const SAFE_GUTTER = 24;

            const maxHorizontalTravel = Math.max(0, (rootWidth - canvasRect.width) / 2 - SAFE_GUTTER);

            const rawAnchors:
              MarkerAnchor[] =
              elements
                .map(
                  (element) => {

                    const rect =
                      element.getBoundingClientRect();


                    const y =
                      (
                        rect.top -
                        rootRect.top
                      ) +
                      rect.height / 2;


                        const rawX =
                            Number(
                                element.dataset.markerX ??
                                0
                            );


                            /*
                            * -100 → extremo izquierdo
                            *    0 → centro
                            * +100 → extremo derecho
                            */

                            const normalizedX =
                            gsap.utils.clamp(
                                -100,
                                100,
                                Number.isFinite(rawX)
                                ? rawX
                                : 0
                            );


                            /*
                            * Ancho visual real del marker.
                            */

                            


                            return {
                              y, x:(normalizedX / 100) * maxHorizontalTravel * movementScale};
                            }
                )
                .sort(
                  (a, b) =>
                    a.y -
                    b.y
                );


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


            const tipViewportY =
              canvasRect.top +
              canvasRect.height *
                markerTipY;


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
                  markerTipOffsetX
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

        <path
          ref={guidePathRef}
          className="about-marker-experience__guide"
        />


        <path
          ref={strokePathRef}
          className="about-marker-experience__stroke"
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