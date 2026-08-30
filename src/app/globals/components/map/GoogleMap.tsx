"use client";

import { useEffect, useRef } from "react";
import {
  importLibrary,
  setOptions
} from "@googlemaps/js-api-loader";

import mapStyle from "./mapStyle";

type GoogleMapProps = {
  lat: number;
  lng: number;
  zoom?: number;
  markerSrc?: string;
  markerWidth?: number;
  markerHeight?: number;
  className?: string;
};

export default function GoogleMap({
  lat,
  lng,
  zoom = 15,
  markerSrc = "/icons/map/marker.svg",
  markerWidth = 50,
  markerHeight = 50,
  className = ""
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const apiKey =
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      console.error(
        "Falta NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"
      );
      return;
    }

    let isCancelled = false;

    let customOverlay:
      | google.maps.OverlayView
      | null = null;

    const initMap = async () => {
      /*
       * Configuración global del loader.
       *
       * IMPORTANTE:
       * No usamos mapId.
       */
      setOptions({
        key: apiKey,
        v: "weekly"
      });

      /*
       * Cargamos solamente la librería
       * necesaria para el mapa.
       */
      const { Map } =
        (await importLibrary(
          "maps"
        )) as google.maps.MapsLibrary;

      if (
        isCancelled ||
        !mapRef.current
      ) {
        return;
      }

      const position = {
        lat,
        lng
      };

      /*
       * MAPA
       *
       * Aquí aplicamos directamente
       * nuestro JSON estilo Snazzy.
       *
       * No existe mapId.
       */
      const map = new Map(
        mapRef.current,
        {
          center: position,
          zoom,

          styles: mapStyle,

          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,

          zoomControl: true,

          clickableIcons: false,

          gestureHandling: "cooperative"
        }
      );

      /*
       * =====================================
       * CUSTOM MARKER
       * =====================================
       *
       * En lugar de AdvancedMarkerElement
       * usamos OverlayView.
       *
       * Esto nos permite:
       *
       * - no usar Map ID
       * - usar cualquier SVG
       * - controlar completamente CSS
       * - animarlo si después queremos
       */

      class CustomMarker extends google.maps.OverlayView {
        private position:
          google.maps.LatLngLiteral;

        private element:
          HTMLDivElement | null = null;

        constructor(
          markerPosition:
            google.maps.LatLngLiteral
        ) {
          super();

          this.position =
            markerPosition;
        }

        /*
         * Se ejecuta cuando el overlay
         * se añade al mapa.
         */
        onAdd() {
          const element =
            document.createElement("div");

          element.className =
            "google-map__marker";

          /*
           * Imagen del marker.
           */
          const img =
            document.createElement("img");

          img.src = markerSrc;
          img.alt = "";
          img.width = markerWidth;
          img.height = markerHeight;
          img.draggable = false;

          element.appendChild(img);

          this.element = element;

          /*
           * overlayMouseTarget:
           *
           * permite que posteriormente
           * podamos añadir clicks,
           * hover, etc.
           *
           * Si nunca será interactivo
           * también podríamos utilizar
           * overlayLayer.
           */
          const panes =
            this.getPanes();

          panes?.overlayMouseTarget.appendChild(
            element
          );
        }

        /*
         * Google ejecuta draw cada vez
         * que necesita recalcular la
         * posición del overlay.
         */
        draw() {
          if (!this.element) return;

          const projection =
            this.getProjection();

          if (!projection) return;

          const latLng =
            new google.maps.LatLng(
              this.position
            );

          const point =
            projection.fromLatLngToDivPixel(
              latLng
            );

          if (!point) return;

          /*
           * El punto representa la
           * coordenada exacta.
           *
           * CSS se encargará de que
           * la punta inferior del SVG
           * coincida con ella.
           */
          this.element.style.left =
            `${point.x}px`;

          this.element.style.top =
            `${point.y}px`;
        }

        /*
         * Cleanup.
         */
        onRemove() {
          if (!this.element) return;

          this.element.remove();
          this.element = null;
        }
      }

      customOverlay =
        new CustomMarker(position);

      customOverlay.setMap(map);
    };

    initMap().catch((error) => {
      console.error(
        "Error cargando Google Maps:",
        error
      );
    });

    return () => {
      isCancelled = true;

      if (customOverlay) {
        customOverlay.setMap(null);
        customOverlay = null;
      }
    };
  }, [
    lat,
    lng,
    zoom,
    markerSrc,
    markerWidth,
    markerHeight
  ]);

  return (
    <div
      className={`google-map ${className}`}
      ref={mapRef}
    />
  );
}