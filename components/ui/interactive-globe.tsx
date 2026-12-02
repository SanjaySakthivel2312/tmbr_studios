"use client";

/**
 * InteractiveGlobe — a clean dotted world globe.
 *
 * Real coastlines (Natural Earth), drag-to-rotate with inertia, smooth fly-to-city,
 * great-circle arcs from the selected office, and clickable pins.
 * No particle / cursor effects: the dots stay put.
 */

import React, { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { LAND_B64 } from "./interactive-globe-data";
import { palette } from "@/lib/palette";

export interface GlobeMarker {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  city: string;
  /** IANA time zone, used by consumers (e.g. a live local clock) */
  timezone?: string;
}

interface InteractiveGlobeProps {
  markers?: GlobeMarker[];
  activeMarkerId?: string;
  onSelectMarker?: (marker: GlobeMarker) => void;
  className?: string;
  /** Draw great-circle arcs from the active office to the others (default true) */
  showArcs?: boolean;
}

const DEFAULT_MARKERS: GlobeMarker[] = [
  { id: "coimbatore", name: "Timberfry Studios Flagship Atelier", address: "Mettupalayam, Coimbatore, Tamil Nadu", lat: 11.3, lng: 76.94, city: "Mettupalayam, Coimbatore", timezone: "Asia/Kolkata" },
  { id: "chennai", name: "Timberfry Studios Coastal Studio", address: "Boat Club Road, RA Puram, Chennai", lat: 13.08, lng: 80.27, city: "Chennai", timezone: "Asia/Kolkata" },
  { id: "bengaluru", name: "Timberfry Studios Urban Atelier", address: "100ft Road, Indiranagar, Bengaluru", lat: 12.97, lng: 77.59, city: "Bengaluru", timezone: "Asia/Kolkata" },
  { id: "kochi", name: "Timberfry Studios Heritage Studio", address: "Fort Kochi Waterfront, Kerala", lat: 9.93, lng: 76.27, city: "Kochi", timezone: "Asia/Kolkata" },
  { id: "mumbai", name: "Timberfry Studios Penthouse Studio", address: "Bandra Kurla Complex, Mumbai", lat: 19.08, lng: 72.88, city: "Mumbai", timezone: "Asia/Kolkata" },
  { id: "delhi", name: "Timberfry Studios Capital Studio", address: "Sundar Nagar, New Delhi", lat: 28.61, lng: 77.21, city: "New Delhi", timezone: "Asia/Kolkata" },
];

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ALPHA_BUCKETS = 14;

/* ── land dots: unit vectors in the globe frame (x right, y DOWN, z toward viewer at lng 0) ── */
interface Land {
  n: number;
  ux: Float32Array;
  uy: Float32Array;
  uz: Float32Array;
}
let landCache: Land | null = null;
function getLand(): Land {
  if (landCache) return landCache;
  const bin = atob(LAND_B64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  const n = bytes.length / 4;
  const land: Land = { n, ux: new Float32Array(n), uy: new Float32Array(n), uz: new Float32Array(n) };
  for (let i = 0; i < n; i++) {
    const φ = (dv.getInt16(i * 4, true) / 100) * DEG;
    const λ = (dv.getInt16(i * 4 + 2, true) / 100) * DEG;
    land.ux[i] = Math.cos(φ) * Math.sin(λ);
    land.uy[i] = -Math.sin(φ);
    land.uz[i] = Math.cos(φ) * Math.cos(λ);
  }
  landCache = land;
  return land;
}

interface Proj {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

class GlobeEngine {
  onTip: ((x: number, y: number, visible: boolean) => void) | null = null;
  onPick: ((id: string) => void) | null = null;
  onHover: ((hovering: boolean) => void) | null = null;

  private ctx: CanvasRenderingContext2D;
  private land = getLand();
  private showArcs: boolean;
  private reducedMotion: boolean;

  private w = 1;
  private h = 1;
  private cx = 0;
  private cy = 0;
  private R = 100;
  private dpr = 1;
  private bodyGrad: CanvasGradient | null = null;
  private haloGrad: CanvasGradient | null = null;

  private rotY = -76.96 * DEG;
  private rotX = 0.12;
  private velY = 0;
  private targetY = -76.96 * DEG;
  private targetX = 0.12;
  private focusing = false;

  private dragging = false;
  private dragDist = 0;
  private lastPt = { x: 0, y: 0 };
  private hovering = false;

  private time = 0;
  private fade = 0;
  private started = false;
  private raf = 0;
  private running = false;
  private last = 0;
  private visible = true;

  private markers: GlobeMarker[] = [];
  private activeId = "";
  private proj: Proj[] = [];

  constructor(private canvas: HTMLCanvasElement, opts: { showArcs: boolean; reducedMotion: boolean }) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
    this.showArcs = opts.showArcs;
    this.reducedMotion = opts.reducedMotion;
    if (opts.reducedMotion) {
      this.fade = 1;
      this.started = true;
    }
  }

  setShowArcs(v: boolean) {
    this.showArcs = v;
  }

  setMarkers(m: GlobeMarker[]) {
    this.markers = m;
    this.proj = m.map((mk) => ({ id: mk.id, x: 0, y: 0, visible: false }));
  }

  setActive(id: string, immediate = false) {
    this.activeId = id;
    const m = this.markers.find((k) => k.id === id);
    if (!m) return;
    this.targetY = -m.lng * DEG;
    this.targetX = clamp(-m.lat * DEG * 0.6, -0.9, 0.9);
    if (immediate) {
      this.rotY = this.targetY;
      this.rotX = this.targetX;
      this.focusing = false;
    } else {
      this.focusing = true;
      this.velY = 0;
    }
    this.wake();
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.cx = this.w / 2;
    this.cy = this.h / 2;
    this.R = Math.min(this.w, this.h) * 0.4;
    const { ctx, cx, cy, R } = this;
    const body = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.05, cx, cy, R);
    body.addColorStop(0, "#2A2B23");
    body.addColorStop(0.55, palette.smokeSoft);
    body.addColorStop(1, palette.smoke);
    this.bodyGrad = body;
    const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.45);
    halo.addColorStop(0, "rgba(201,166,107,0.16)");
    halo.addColorStop(0.35, "rgba(176,141,87,0.05)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    this.haloGrad = halo;
    this.draw();
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) {
      this.started = true;
      this.wake();
    } else this.stop();
  }

  /* pointer */
  pointerDown(x: number, y: number) {
    this.dragging = true;
    this.dragDist = 0;
    this.lastPt = { x, y };
    this.focusing = false;
    this.velY = 0;
    this.hovering = true;
    this.wake();
  }
  pointerMove(x: number, y: number) {
    this.hovering = true;
    if (this.dragging) {
      const dx = x - this.lastPt.x;
      const dy = y - this.lastPt.y;
      this.dragDist += Math.abs(dx) + Math.abs(dy);
      this.rotY += dx / this.R;
      this.rotX = clamp(this.rotX + dy / this.R, -1.1, 1.1);
      this.velY = this.velY * 0.5 + (dx / this.R) * 0.5;
      this.lastPt = { x, y };
    }
    this.onHover?.(!!this.hit(x, y));
    this.wake();
  }
  pointerUp(x: number, y: number, touch: boolean) {
    const wasDrag = this.dragging;
    this.dragging = false;
    if (wasDrag && this.dragDist < 6) {
      const hit = this.hit(x, y);
      if (hit) this.onPick?.(hit);
    }
    if (touch) this.hovering = false;
    this.wake();
  }
  pointerLeave() {
    this.dragging = false;
    this.hovering = false;
    this.onHover?.(false);
  }
  private hit(x: number, y: number): string | null {
    let best: string | null = null;
    let bd = 16 * 16;
    for (const p of this.proj) {
      if (!p.visible) continue;
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = p.id;
      }
    }
    return best;
  }

  /* loop */
  private wake() {
    if (this.running || !this.visible || !this.started) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
  destroy() {
    this.stop();
  }

  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = clamp((now - this.last) / 16.6667, 0.25, 3);
    this.last = now;
    if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / 50);
    this.time += dt / 60;

    if (!this.dragging) {
      if (this.focusing) {
        const dy = ((((this.targetY - this.rotY + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
        const k = 1 - Math.pow(0.94, dt);
        this.rotY += dy * k;
        this.rotX += (this.targetX - this.rotX) * k;
        if (Math.abs(dy) < 0.003 && Math.abs(this.targetX - this.rotX) < 0.003) this.focusing = false;
      } else {
        this.rotY += this.velY * dt;
        this.velY *= Math.pow(0.95, dt);
        if (!this.hovering && !this.reducedMotion) this.rotY += 0.0008 * dt;
      }
    }
    this.draw();
  };

  private draw() {
    const ctx = this.ctx;
    const { w, h, cx, cy, R, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!this.bodyGrad || !this.haloGrad || !this.started) return;

    const fade = this.fade;
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const scale = R / 200;

    ctx.globalAlpha = fade;
    ctx.fillStyle = this.haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.45, 0, TAU);
    ctx.fill();
    ctx.fillStyle = this.bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();

    let rx = 0;
    let ry = 0;
    let rz = 0;
    const rot = (x0: number, y0: number, z0: number) => {
      const x1 = x0 * cosY + z0 * sinY;
      const z1 = -x0 * sinY + z0 * cosY;
      rx = x1;
      ry = y0 * cosX - z1 * sinX;
      rz = y0 * sinX + z1 * cosX;
    };

    // graticule
    ctx.strokeStyle = "rgba(201,166,107,0.075)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let lng = -180; lng < 180; lng += 30) {
      let pen = false;
      for (let lat = -80; lat <= 80; lat += 8) {
        const φ = lat * DEG;
        const λ = lng * DEG;
        rot(Math.cos(φ) * Math.sin(λ), -Math.sin(φ), Math.cos(φ) * Math.cos(λ));
        if (rz > 0) {
          if (pen) ctx.lineTo(cx + rx * R, cy + ry * R);
          else ctx.moveTo(cx + rx * R, cy + ry * R);
          pen = true;
        } else pen = false;
      }
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      let pen = false;
      const φ = lat * DEG;
      for (let lng = -180; lng <= 180; lng += 6) {
        const λ = lng * DEG;
        rot(Math.cos(φ) * Math.sin(λ), -Math.sin(φ), Math.cos(φ) * Math.cos(λ));
        if (rz > 0) {
          if (pen) ctx.lineTo(cx + rx * R, cy + ry * R);
          else ctx.moveTo(cx + rx * R, cy + ry * R);
          pen = true;
        } else pen = false;
      }
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(201,166,107,0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // land dots, batched by brightness
    const { n, ux, uy, uz } = this.land;
    const paths: Path2D[] = [];
    for (let b = 0; b < ALPHA_BUCKETS; b++) paths.push(new Path2D());
    for (let i = 0; i < n; i++) {
      const x0 = ux[i];
      const y0 = uy[i];
      const z0 = uz[i];
      const x1 = x0 * cosY + z0 * sinY;
      const z1 = -x0 * sinY + z0 * cosY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;
      if (z2 <= 0.02) continue;
      const lit = Math.max(0, -0.5 * x1 - 0.55 * y2 + 0.67 * z2);
      const alpha = (0.15 + 0.62 * z2) * (0.72 + 0.28 * lit) * fade;
      const radius = (0.85 + 1.05 * z2) * scale;
      const bx = cx + x1 * R;
      const by = cy + y2 * R;
      const path = paths[Math.min(ALPHA_BUCKETS - 1, Math.floor(clamp(alpha, 0, 0.999) * ALPHA_BUCKETS))];
      path.moveTo(bx + radius, by);
      path.arc(bx, by, radius, 0, TAU);
    }
    for (let b = 0; b < ALPHA_BUCKETS; b++) {
      ctx.fillStyle = `rgba(226,200,150,${((b + 0.5) / ALPHA_BUCKETS).toFixed(3)})`;
      ctx.fill(paths[b]);
    }

    // arcs + pins
    const unit = (m: GlobeMarker) => {
      const φ = m.lat * DEG;
      const λ = m.lng * DEG;
      return [Math.cos(φ) * Math.sin(λ), -Math.sin(φ), Math.cos(φ) * Math.cos(λ)] as const;
    };
    const active = this.markers.find((m) => m.id === this.activeId);
    if (this.showArcs && active && fade > 0.5) {
      const a = unit(active);
      for (const m of this.markers) {
        if (m.id === active.id) continue;
        const b = unit(m);
        const th = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
        if (th < 0.02) continue;
        const s = Math.sin(th);
        const lift = 0.04 + 0.22 * Math.min(1, th / 2.2);
        const SEG = 44;
        ctx.strokeStyle = "rgba(246,241,231,0.38)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 5]);
        ctx.lineDashOffset = -this.time * 28;
        ctx.beginPath();
        let pen = false;
        for (let k = 0; k <= SEG; k++) {
          const tt = k / SEG;
          const wa = Math.sin((1 - tt) * th) / s;
          const wb = Math.sin(tt * th) / s;
          const hgt = 1 + lift * Math.sin(Math.PI * tt);
          rot((a[0] * wa + b[0] * wb) * hgt, (a[1] * wa + b[1] * wb) * hgt, (a[2] * wa + b[2] * wb) * hgt);
          if (rz > 0 || rx * rx + ry * ry > 1) {
            const sx = cx + rx * R;
            const sy = cy + ry * R;
            if (pen) ctx.lineTo(sx, sy);
            else ctx.moveTo(sx, sy);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textBaseline = "middle";
    let tip: { x: number; y: number; vis: boolean } | null = null;
    this.markers.forEach((m, mi) => {
      const u = unit(m);
      rot(u[0], u[1], u[2]);
      const visible = rz > 0.05;
      const sx = cx + rx * R;
      const sy = cy + ry * R;
      const p = this.proj[mi];
      if (p) {
        p.x = sx;
        p.y = sy;
        p.visible = visible;
      }
      const isActive = m.id === this.activeId;
      if (isActive) tip = { x: sx, y: sy, vis: visible };
      if (!visible) return;
      const f = clamp(rz * 2.2, 0, 1) * fade;
      if (isActive) {
        for (let k = 0; k < 2; k++) {
          const ph = (this.time * 0.55 + k * 0.5) % 1;
          ctx.strokeStyle = `rgba(181,96,58,${((1 - ph) * 0.8 * f).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + ph * 20, 0, TAU);
          ctx.stroke();
        }
        ctx.fillStyle = palette.terracotta;
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = palette.ivory;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.2, 0, TAU);
        ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(201,166,107,${(0.55 * f).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = `rgba(246,241,231,${(0.85 * f).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(237,227,209,${(0.8 * f).toFixed(3)})`;
        ctx.fillText(m.city, sx + 10, sy + 0.5);
      }
    });
    const t = tip as { x: number; y: number; vis: boolean } | null;
    if (t) this.onTip?.(t.x, t.y, t.vis);
  }
}

/* ── React wrapper ─────────────────────────────────────────────────── */

export function InteractiveGlobe({
  markers = DEFAULT_MARKERS,
  activeMarkerId,
  onSelectMarker,
  className,
  showArcs = true,
}: InteractiveGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const tipVisibleRef = useRef(false);
  const [internalId, setInternalId] = useState<string>(activeMarkerId ?? markers[0]?.id ?? "");

  const currentId = activeMarkerId ?? internalId;
  const active = markers.find((m) => m.id === currentId) ?? markers[0];

  const onSelectRef = useRef(onSelectMarker);
  const markersRef = useRef(markers);
  const currentIdRef = useRef(currentId);
  useEffect(() => {
    onSelectRef.current = onSelectMarker;
    markersRef.current = markers;
    currentIdRef.current = currentId;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let engine: GlobeEngine;
    try {
      engine = new GlobeEngine(canvas, { showArcs, reducedMotion: reduced });
    } catch {
      return;
    }
    engineRef.current = engine;
    engine.setMarkers(markersRef.current);
    engine.setActive(currentIdRef.current, true);

    engine.onTip = (x, y, vis) => {
      const tip = tipRef.current;
      if (!tip) return;
      tip.style.transform = `translate3d(${x}px,${y - 16}px,0) translate(-50%,-100%)`;
      if (tipVisibleRef.current !== vis) {
        tipVisibleRef.current = vis;
        tip.style.opacity = vis ? "1" : "0";
      }
    };
    engine.onPick = (id) => {
      const m = markersRef.current.find((k) => k.id === id);
      if (!m) return;
      setInternalId(id);
      onSelectRef.current?.(m);
    };
    engine.onHover = (over) => {
      container.style.cursor = over ? "pointer" : "grab";
    };

    const ro = new ResizeObserver(() => engine.resize(container.clientWidth, container.clientHeight));
    ro.observe(container);
    engine.resize(container.clientWidth, container.clientHeight);
    const io = new IntersectionObserver(([e]) => engine.setVisible(e.isIntersecting), { threshold: [0, 0.1] });
    io.observe(container);

    return () => {
      io.disconnect();
      ro.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
    // created once; later prop changes are pushed in the effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setShowArcs(showArcs);
  }, [showArcs]);

  useEffect(() => {
    engineRef.current?.setMarkers(markers);
    engineRef.current?.setActive(currentId, false);
  }, [markers, currentId]);

  const rel = (e: React.PointerEvent) => {
    const r = containerRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div
      ref={containerRef}
      className={`relative h-full min-h-[440px] w-full select-none ${className ?? ""}`}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        const p = rel(e);
        engineRef.current?.pointerDown(p.x, p.y);
      }}
      onPointerMove={(e) => {
        const p = rel(e);
        engineRef.current?.pointerMove(p.x, p.y);
      }}
      onPointerUp={(e) => {
        const p = rel(e);
        engineRef.current?.pointerUp(p.x, p.y, e.pointerType === "touch");
      }}
      onPointerCancel={() => engineRef.current?.pointerLeave()}
      onPointerLeave={() => engineRef.current?.pointerLeave()}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        role="img"
        aria-label={`Interactive globe of studio locations. Selected: ${active?.city ?? ""}`}
      />

      <div ref={tipRef} className="pointer-events-none absolute left-0 top-0 z-20 opacity-0 transition-opacity duration-200 will-change-transform">
        <div className="relative flex items-center gap-2.5 rounded-xl border border-ink/10 bg-ivory px-3.5 py-2.5 shadow-2xl">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-terracotta">
            <MapPin className="size-3.5 text-ivory" />
          </div>
          <div className="min-w-0">
            <p className="whitespace-nowrap text-xs font-semibold leading-none tracking-tight text-ink">{active?.name}</p>
            <p className="mt-1 whitespace-nowrap font-mono text-[10px] text-umber">{active?.address}</p>
          </div>
          <span className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 bg-ivory" />
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-brass-light">
        <span className="size-1.5 rounded-full bg-terracotta" />
        Drag to rotate
      </div>
    </div>
  );
}

export default InteractiveGlobe;