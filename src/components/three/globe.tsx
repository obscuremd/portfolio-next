"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Group, MeshPhongMaterial } from "three";
import ThreeGlobe from "three-globe";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import topology from "world-atlas/countries-110m.json";
import { motion } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/use-media-query";

/**
 * Aceternity UI's globe (`npx shadcn add @aceternity/globe`), adapted for this site:
 * - country shapes come from world-atlas (Natural Earth 110m) instead of a hand-copied globe.json;
 * - it stays on @react-three/fiber 9 (the registry pins the v10 alpha);
 * - it stops rendering and animating while off screen;
 * - with reduced motion it holds still and draws the arcs solid;
 * - drag-to-rotate is for mouse users only, so touch scrolling over it still scrolls the page.
 */

const topo = topology as unknown as Topology<{ countries: GeometryCollection }>;
// At 110m a few slivers quantise down to one repeated point (North Korea has one). h3 can't
// fill a polygon with no area and three-globe would throw, so drop any with < 3 distinct corners.
const solid = (ring: number[][]) => new Set(ring.map((p) => p.join())).size >= 3;
const countries = feature(topo, topo.objects.countries).features.map((f) =>
  f.geometry?.type === "MultiPolygon"
    ? { ...f, geometry: { ...f.geometry, coordinates: f.geometry.coordinates.filter((poly) => solid(poly[0])) } }
    : f,
);

const RING_PROPAGATION_SPEED = 3;
const CAMERA_Z = 300;
const DEG = Math.PI / 180;

export type Position = {
  order: number;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  arcAlt: number;
  color: string;
};

export type GlobeConfig = {
  pointSize?: number;
  globeColor?: string;
  showAtmosphere?: boolean;
  atmosphereColor?: string;
  atmosphereAltitude?: number;
  emissive?: string;
  emissiveIntensity?: number;
  shininess?: number;
  polygonColor?: string;
  ringColor?: string;
  ambientLight?: string;
  directionalLeftLight?: string;
  directionalTopLight?: string;
  pointLight?: string;
  arcTime?: number;
  arcLength?: number;
  rings?: number;
  maxRings?: number;
  initialPosition?: { lat: number; lng: number };
  autoRotate?: boolean;
  autoRotateSpeed?: number;
};

type WorldProps = { globeConfig: GlobeConfig; data: Position[] };

const defaults = {
  pointSize: 1,
  atmosphereColor: "#ffffff",
  showAtmosphere: true,
  atmosphereAltitude: 0.1,
  polygonColor: "rgba(255,255,255,0.7)",
  ringColor: "#ffffff",
  globeColor: "#1d072e",
  emissive: "#000000",
  emissiveIntensity: 0.1,
  shininess: 0.9,
  arcTime: 2000,
  arcLength: 0.9,
  rings: 1,
  maxRings: 3,
  autoRotate: true,
  autoRotateSpeed: 1,
} satisfies GlobeConfig;

/** "#2ee59d" -> fading rgba() interpolator for three-globe rings. */
function fade(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (t: number) => `rgba(${r},${g},${b},${Math.max(0, 1 - t)})`;
}

export function Globe({ globeConfig, data, animate, active }: WorldProps & { animate: boolean; active: boolean }) {
  const group = useRef<Group>(null);
  const globe = useRef<ThreeGlobe | null>(null);
  const c = { ...defaults, ...globeConfig };
  const { lat = 0, lng = 0 } = globeConfig.initialPosition ?? {};

  // Create the globe once. Effects run in order, so the ones below always see it.
  useEffect(() => {
    const parent = group.current;
    const g = new ThreeGlobe({ animateIn: true });
    globe.current = g;
    parent?.add(g);
    return () => {
      parent?.remove(g);
      g._destructor();
      globe.current = null;
    };
  }, []);

  // initialPosition: turn that lat/lng to face the camera; the auto-rotate carries on from there.
  useEffect(() => {
    group.current?.rotation.set(lat * DEG, -lng * DEG, 0);
  }, [lat, lng]);

  useEffect(() => {
    const m = globe.current?.globeMaterial() as MeshPhongMaterial | undefined;
    if (!m) return;
    m.color.set(c.globeColor);
    m.emissive.set(c.emissive);
    m.emissiveIntensity = c.emissiveIntensity;
    m.shininess = c.shininess;
  }, [c.globeColor, c.emissive, c.emissiveIntensity, c.shininess]);

  useEffect(() => {
    const g = globe.current;
    if (!g) return;

    // Arc ends become points; drop duplicates so shared cities draw once.
    const points = data
      .flatMap((a) => [
        { order: a.order, color: a.color, lat: a.startLat, lng: a.startLng },
        { order: a.order, color: a.color, lat: a.endLat, lng: a.endLng },
      ])
      .filter((p, i, all) => all.findIndex((q) => q.lat === p.lat && q.lng === p.lng) === i);

    g.hexPolygonsData(countries)
      .hexPolygonResolution(3)
      .hexPolygonMargin(0.7)
      .showAtmosphere(c.showAtmosphere)
      .atmosphereColor(c.atmosphereColor)
      .atmosphereAltitude(c.atmosphereAltitude)
      .hexPolygonColor(() => c.polygonColor);

    g.arcsData(data)
      .arcStartLat((d) => (d as Position).startLat)
      .arcStartLng((d) => (d as Position).startLng)
      .arcEndLat((d) => (d as Position).endLat)
      .arcEndLng((d) => (d as Position).endLng)
      .arcColor((d: object) => (d as Position).color)
      .arcAltitude((d) => (d as Position).arcAlt)
      .arcStroke((d) => [0.32, 0.28, 0.3][(d as Position).order % 3])
      .arcDashLength(animate ? c.arcLength : 1)
      .arcDashInitialGap((d) => (animate ? (d as Position).order : 0))
      .arcDashGap(animate ? 15 : 0)
      .arcDashAnimateTime(() => (animate ? c.arcTime : 0));

    g.pointsData(points)
      .pointColor((d) => (d as Position).color)
      .pointsMerge(true)
      .pointAltitude(0)
      .pointRadius(2 * c.pointSize);

    g.ringsData([])
      .ringColor(() => fade(c.ringColor))
      .ringMaxRadius(c.maxRings)
      .ringPropagationSpeed(RING_PROPAGATION_SPEED)
      .ringRepeatPeriod((c.arcTime * c.arcLength) / c.rings);
  }, [
    data,
    animate,
    c.pointSize,
    c.showAtmosphere,
    c.atmosphereColor,
    c.atmosphereAltitude,
    c.polygonColor,
    c.ringColor,
    c.arcLength,
    c.arcTime,
    c.rings,
    c.maxRings,
  ]);

  // Rings pulse out of a random handful of arc origins every couple of seconds.
  useEffect(() => {
    const g = globe.current;
    if (!g || !animate || !active || !data.length) return;
    const pulse = () => {
      const picked = data.filter(() => Math.random() < 0.8);
      const rings = (picked.length ? picked : data.slice(0, 1))
        .map((d) => ({ lat: d.startLat, lng: d.startLng }))
        .filter((p, i, all) => all.findIndex((q) => q.lat === p.lat && q.lng === p.lng) === i);
      g.ringsData(rings);
    };
    pulse();
    const id = setInterval(pulse, 2000);
    return () => clearInterval(id);
  }, [data, animate, active]);

  // three-globe runs its own ticker for arcs and rings; stop it when nobody can see it.
  useEffect(() => {
    const g = globe.current;
    if (!g) return;
    if (active && animate) g.resumeAnimation();
    else g.pauseAnimation();
  }, [active, animate]);

  useFrame((_, delta) => {
    if (animate && c.autoRotate && group.current) {
      // Same pace as OrbitControls' autoRotate: speed 1 is one turn a minute.
      group.current.rotation.y += ((Math.PI * 2) / 60) * c.autoRotateSpeed * Math.min(delta, 0.1);
    }
  });

  return <group ref={group} />;
}

export function World({ globeConfig, data, className }: WorldProps & { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const animate = !useMediaQuery(motion.reduce);
  const mouse = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "150px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className} data-cursor={mouse ? "Drag" : undefined}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        camera={{ fov: 50, near: 180, far: 1800, position: [0, 0, CAMERA_Z] }}
        style={{ touchAction: "pan-y" }}
      >
        <ambientLight color={globeConfig.ambientLight} intensity={0.6} />
        <directionalLight color={globeConfig.directionalLeftLight} position={[-400, 100, 400]} />
        <directionalLight color={globeConfig.directionalTopLight} position={[-200, 500, 200]} />
        <pointLight color={globeConfig.pointLight} position={[-200, 500, 200]} intensity={0.8} />
        <Globe globeConfig={globeConfig} data={data} animate={animate} active={active} />
        {mouse && (
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            minDistance={CAMERA_Z}
            maxDistance={CAMERA_Z}
            minPolarAngle={Math.PI / 3.5}
            maxPolarAngle={Math.PI - Math.PI / 3}
          />
        )}
      </Canvas>
    </div>
  );
}
