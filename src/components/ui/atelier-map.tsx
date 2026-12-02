"use client";

import React, { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap } from "maplibre-gl";
import { ArrowUpRight, Check, Copy, LocateFixed, Minus, Navigation, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ATELIER,
  ATELIER_ADDRESS,
  ATELIER_COORDS,
  DIRECTIONS_URL,
  GOOGLE_MAPS_URL,
  HOURS_LABEL,
  KM_FROM_COIMBATORE,
  openStatus,
} from "@/lib/atelier";
import { atelierMapStyle } from "@/lib/atelier-map-style";

/**
 * The atelier on a live street map, for the contact section.
 *
 * A dark map in the site's own colours (OpenStreetMap data through
 * OpenFreeMap, drawn with MapLibre). The map library loads only as the card
 * nears the screen; once it's in view the camera flies in from the Coimbatore
 * district to the studio's street and the pin drops onto it. Below the map:
 * the address, the distance from Coimbatore, the local time, and buttons for
 * directions, Google Maps and copying the address.
 *
 * Plain scrolling over the map scrolls the page; ⌘/Ctrl + scroll (or two
 * fingers on a phone) moves the map, so the map never traps the page.
 *
 * MapLibre runs its tile work in a web worker, served from
 * public/vendor/maplibre-gl-worker-<version>.mjs; `npm install` copies it
 * there (scripts/copy-maplibre-worker.mjs).
 *
 * Styles: atelier-map.css beside this file.
 */

const START_ZOOM = 10.4;
const FINAL_ZOOM = 15;
/** Gives up on the live map, and shows the fallback, after this long. */
const LOAD_TIMEOUT = 15000;

type Status = "idle" | "loading" | "ready" | "failed";

/** True when the page shouldn't animate (reduced motion, or the layout's motion flag is off). */
const still = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion !== "on";

const PIN_HTML = `
  <span class="am-pin-ground" aria-hidden="true"><i></i><i></i></span>
  <span class="am-pin-drop" aria-hidden="true">
    <span class="am-pin-tag"><b>${ATELIER.name}</b><small>${ATELIER.label}</small></span>
    <span class="am-pin-head"><img src="/images/timberfry-studios-mark.png" alt="" width="30" height="30" /></span>
    <span class="am-pin-stem"></span>
  </span>`;

export function AtelierMap({ className }: { className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [landed, setLanded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    const holder = canvasRef.current;
    if (!card || !holder) return;

    let cancelled = false;
    let map: MapLibreMap | null = null;
    let loaded = false;
    let inView = false;
    let flown = false;
    let timer = 0;

    // Fly in once, when the map is both drawn and on screen.
    const flyIn = () => {
      if (flown || !loaded || !inView || !map) return;
      flown = true;
      if (still()) {
        setLanded(true);
        return;
      }
      map.once("moveend", () => !cancelled && setLanded(true));
      map.flyTo({ center: ATELIER.lngLat, zoom: FINAL_ZOOM, duration: 3400, curve: 1.3, essential: true });
    };

    const start = async () => {
      setStatus("loading");
      try {
        const maplibre = await import("maplibre-gl");
        if (cancelled) return;
        maplibre.setWorkerUrl(`/vendor/maplibre-gl-worker-${maplibre.getVersion()}.mjs`);

        map = new maplibre.Map({
          container: holder,
          style: atelierMapStyle,
          center: ATELIER.lngLat,
          zoom: still() ? FINAL_ZOOM : START_ZOOM,
          minZoom: 4,
          maxZoom: 18.5,
          cooperativeGestures: true,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          attributionControl: { compact: true },
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();
        // Sit the pin a little below the middle, leaving room for its name tag.
        map.setPadding({ top: 90, right: 0, bottom: 0, left: 0 });

        const pin = document.createElement("div");
        pin.className = "am-pin";
        pin.innerHTML = PIN_HTML;
        new maplibre.Marker({ element: pin, anchor: "bottom" }).setLngLat(ATELIER.lngLat).addTo(map);

        timer = window.setTimeout(() => !loaded && !cancelled && setStatus("failed"), LOAD_TIMEOUT);
        map.once("load", () => {
          if (cancelled) return;
          loaded = true;
          window.clearTimeout(timer);
          // On a narrow card, fold the map credits behind their ⓘ button (one tap to read).
          if (holder.clientWidth < 480) {
            const credits = holder.querySelector("details.maplibregl-ctrl-attrib");
            credits?.removeAttribute("open");
            credits?.classList.remove("maplibregl-compact-show");
          }
          setStatus("ready");
          flyIn();
        });
      } catch {
        // No WebGL, or the library failed to load.
        if (!cancelled) setStatus("failed");
      }
    };

    // Load the library a screen ahead; fly in once the card is well in view.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "600px 0px" }
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) flyIn();
      },
      { threshold: 0.4 }
    );
    near.observe(card);
    seen.observe(holder);

    // ⌘/Ctrl + scroll zooms the map; keep the page's smooth scroll out of it.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) e.stopPropagation();
    };
    holder.addEventListener("wheel", onWheel, { passive: true });

    // Open or closed, by the studio's clock (filled in here, so the server's time never shows).
    const tick = () => {
      const el = statusRef.current;
      if (!el) return;
      const { open, label } = openStatus();
      if (el.textContent !== label) el.textContent = label;
      el.dataset.open = String(open);
    };
    tick();
    const clockId = window.setInterval(tick, 20000);

    return () => {
      cancelled = true;
      near.disconnect();
      seen.disconnect();
      holder.removeEventListener("wheel", onWheel);
      window.clearTimeout(timer);
      window.clearInterval(clockId);
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  // Forget the "Copied" tick after a moment.
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const zoom = (by: 1 | -1) => {
    const map = mapRef.current;
    if (!map) return;
    const options = { duration: still() ? 0 : 320 };
    if (by > 0) map.zoomIn(options);
    else map.zoomOut(options);
  };

  const recenter = () =>
    mapRef.current?.flyTo({ center: ATELIER.lngLat, zoom: FINAL_ZOOM, duration: still() ? 0 : 1400, essential: true });

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${ATELIER.name}, ${ATELIER_ADDRESS}`);
      setCopied(true);
    } catch {
      // Clipboard blocked; the address is printed just above to copy by hand.
    }
  };

  const ready = status === "ready";

  return (
    <div ref={cardRef} className={cn("am", className)} data-status={status} data-landed={landed || undefined}>
      <div className="am-frame">
        <div
          ref={canvasRef}
          className="am-canvas"
          role="region"
          aria-label={`Map showing ${ATELIER.name} at ${ATELIER_ADDRESS}`}
        />

        <div className="am-veil" aria-hidden={status !== "failed"}>
          {status === "failed" ? (
            <div className="am-fallback">
              <span className="am-fallback-pin" aria-hidden="true" />
              <p className="am-fallback-title">{ATELIER.name}</p>
              <p className="am-fallback-text">{ATELIER_ADDRESS}</p>
              <a className="am-btn am-btn-primary" href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">
                Open in Google Maps
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          ) : (
            <span className="am-veil-text">Loading map</span>
          )}
        </div>

        <p className="am-coords" aria-label={`Coordinates ${ATELIER_COORDS}`}>
          <span className="am-north" aria-hidden="true">
            N
          </span>
          {ATELIER_COORDS}
        </p>

        <div className="am-controls" role="group" aria-label="Map controls">
          <button type="button" onClick={() => zoom(1)} disabled={!ready} aria-label="Zoom in">
            <Plus aria-hidden="true" />
          </button>
          <button type="button" onClick={() => zoom(-1)} disabled={!ready} aria-label="Zoom out">
            <Minus aria-hidden="true" />
          </button>
          <button type="button" onClick={recenter} disabled={!ready} aria-label="Back to the atelier">
            <LocateFixed aria-hidden="true" />
          </button>
        </div>

      </div>

      <dl className="am-facts">
        <div>
          <dt>Address</dt>
          <dd>
            {ATELIER.street}
            <br />
            {ATELIER.locality}, {ATELIER.region}
          </dd>
        </div>
        <div>
          <dt>From Coimbatore</dt>
          <dd>About {KM_FROM_COIMBATORE} km north</dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd>
            {HOURS_LABEL}
            <span ref={statusRef} className="am-open" />
          </dd>
        </div>
      </dl>

      <div className="am-actions">
        <a className="am-btn am-btn-primary" href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
          <Navigation aria-hidden="true" />
          Get directions
        </a>
        <a className="am-btn" href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">
          Open in Google Maps
          <ArrowUpRight aria-hidden="true" />
        </a>
        <button type="button" className="am-btn am-btn-ghost" onClick={copyAddress}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Address copied" : "Copy address"}</span>
        </button>
      </div>
    </div>
  );
}

export default AtelierMap;
