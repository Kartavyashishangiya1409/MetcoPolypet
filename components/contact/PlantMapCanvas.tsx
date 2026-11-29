'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { site } from '@/content/site';
import s from './PlantMap.module.scss';

/** The supplied pin glyph, drawn in the current text colour. */
const PIN = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
  <path d="M0 0h20v20H0z" fill="none" />
  <path fill="currentColor" d="M10 2C6.69 2 4 4.69 4 8c0 2.02 1.17 3.71 2.53 4.89c.43.37 1.18.96 1.85 1.83c.74.97 1.41 2.01 1.62 2.71c.21-.7.88-1.74 1.62-2.71c.67-.87 1.42-1.46 1.85-1.83C14.83 11.71 16 10.02 16 8c0-3.31-2.69-6-6-6m0 2.56a3.44 3.44 0 1 1 0 6.88a3.44 3.44 0 0 1 0-6.88" />
</svg>`;

/**
 * Label-free plant map. Esri's light-grey base layer has no place labels, and the pin is a custom
 * div icon so the brand glyph (with its name underneath) replaces the provider marker.
 */
export function PlantMapCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import('leaflet').Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !hostRef.current) return;

      map = L.map(hostRef.current, {
        center: [site.geo.lat, site.geo.lng],
        zoom: 15,
        minZoom: 12,
        maxZoom: 16,
        scrollWheelZoom: false,
        zoomControl: true,
      });
      map.attributionControl.setPrefix(false);

      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri',
          maxZoom: 16,
          maxNativeZoom: 16,
        },
      ).addTo(map);

      L.marker([site.geo.lat, site.geo.lng], {
        icon: L.divIcon({
          className: s.pin,
          html: PIN,
          iconSize: [38, 38],
          iconAnchor: [19, 36],
        }),
        keyboard: false,
      })
        .addTo(map)
        .bindTooltip(site.name, {
          permanent: true,
          direction: 'bottom',
          offset: [0, 2],
          className: 'plant-pin-label',
        });
    })();

    return () => {
      cancelled = true;
      map?.remove();
      map = null;
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={s.canvas}
      role="region"
      aria-label="Metco Polypet plant location map"
    />
  );
}
