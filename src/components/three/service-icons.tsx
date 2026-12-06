"use client";

import { Environment, Float, Lightformer, PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

/**
 * Real-time 3D icons for the services cards.
 *
 * All icons draw into ONE fixed, full-viewport canvas through drei's <View>:
 * each card holds an empty tracking div, and the canvas renders that icon's
 * scene into exactly that rectangle every frame. One WebGL context for any
 * number of icons, instead of one per card.
 */

export type IconKind = "design" | "code" | "game";

/** Written by the card's DOM events, read every frame by the icon. */
export type IconState = {
  /** 0/1 target; smoothed in the render loop. */
  hover: number;
  /** Pointer position over the card, -1 → 1. */
  x: number;
  y: number;
  /** The card element: its GSAP fade (inline opacity) scales the icon in and out. */
  el: HTMLElement | null;
};

const INK = new THREE.Color("#141414");
const GRAPHITE = new THREE.Color("#2a2a2a");
const PAPER = new THREE.Color("#f2f0eb");
const ACCENT = new THREE.Color("#2ee59d");

function Ink({ color = INK }: { color?: THREE.Color }) {
  return <meshPhysicalMaterial color={color} roughness={0.3} metalness={0.55} clearcoat={1} clearcoatRoughness={0.12} />;
}

/** Off-white details: anchors, handles, buttons. */
function Paper() {
  return <meshPhysicalMaterial color={PAPER} roughness={0.35} clearcoat={1} clearcoatRoughness={0.2} />;
}

/** The green part of each icon; it glows brighter while the card is hovered. */
function Accent({ state }: { state: IconState }) {
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  useFrame((_, delta) => {
    const m = mat.current;
    if (m) m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, 0.25 + state.hover * 0.9, 5, delta);
  });
  return (
    <meshPhysicalMaterial
      ref={mat}
      color={ACCENT}
      roughness={0.25}
      metalness={0.1}
      clearcoat={1}
      clearcoatRoughness={0.15}
      emissive={ACCENT}
      emissiveIntensity={0.25}
    />
  );
}

const bevel = (size: number, thickness: number, segments = 6) => ({
  bevelEnabled: true,
  bevelSize: size,
  bevelThickness: thickness,
  bevelSegments: segments,
  curveSegments: 48,
});

/* ---------------------------------------------------------------- design */

/** Vector pen nib with a keyhole slit, editing a bezier curve. */
function PenIcon({ state }: { state: IconState }) {
  const nib = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.25);
    s.bezierCurveTo(0.25, -0.9, 0.62, -0.35, 0.62, 0.15);
    s.lineTo(0.38, 0.55);
    s.lineTo(0.38, 1.0);
    s.lineTo(-0.38, 1.0);
    s.lineTo(-0.38, 0.55);
    s.lineTo(-0.62, 0.15);
    s.bezierCurveTo(-0.62, -0.35, -0.25, -0.9, 0, -1.25);

    // Keyhole: the slit and the round breather hole as one path.
    const hole = new THREE.Path();
    const r = 0.13;
    const half = 0.028;
    const cy = -0.05;
    const meet = cy - Math.sqrt(r * r - half * half);
    const a0 = Math.atan2(meet - cy, half);
    const a1 = Math.PI * 2 + Math.atan2(meet - cy, -half);
    hole.moveTo(half, -0.95);
    hole.lineTo(half, meet);
    hole.absarc(0, cy, r, a0, a1, false);
    hole.lineTo(-half, -0.95);
    hole.closePath();
    s.holes.push(hole);

    const g = new THREE.ExtrudeGeometry(s, { depth: 0.26, ...bevel(0.05, 0.07) });
    g.center();
    return g;
  }, []);

  const curve = useMemo(() => {
    const c = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.55, -1.05, 0.25),
      new THREE.Vector3(-1.1, 0.9, 0.4),
      new THREE.Vector3(0.6, 1.65, 0.2),
      new THREE.Vector3(1.5, 1.05, -0.1),
    );
    return { tube: new THREE.TubeGeometry(c, 96, 0.035, 12, false), c };
  }, []);

  const { c } = curve;
  const handleA = useMemo(() => new THREE.TubeGeometry(new THREE.LineCurve3(c.v0, c.v1), 1, 0.012, 6), [c]);
  const handleB = useMemo(() => new THREE.TubeGeometry(new THREE.LineCurve3(c.v3, c.v2), 1, 0.012, 6), [c]);

  return (
    <group scale={0.95}>
      <mesh geometry={nib} position={[0.15, -0.2, 0]} rotation={[0, 0, -0.55]}>
        <Ink />
      </mesh>
      <mesh geometry={curve.tube}>
        <Accent state={state} />
      </mesh>
      {[handleA, handleB].map((h, i) => (
        <mesh key={i} geometry={h}>
          <meshStandardMaterial color="#8a877f" roughness={0.5} />
        </mesh>
      ))}
      {[c.v0, c.v3].map((v, i) => (
        <RoundedBox key={i} args={[0.2, 0.2, 0.2]} radius={0.04} position={v}>
          <Paper />
        </RoundedBox>
      ))}
      {[c.v1, c.v2].map((v, i) => (
        <mesh key={i} position={v}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <Paper />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ code */

/** "</>" built from rounded bars, so every joint and end is soft. */
function CodeIcon({ state }: { state: IconState }) {
  const t = 0.26; // stroke thickness
  const d = 0.34; // depth
  const len = 1.05;
  const angle = 0.68;
  // Both arms of a chevron end on the same point, so the joint reads as one stroke.
  const k = len / 2 - t / 2;
  const off = k * Math.cos(angle);
  const rise = k * Math.sin(angle);

  const chevron = (dir: 1 | -1, x: number) => (
    <group position={[x, 0, 0]}>
      <RoundedBox args={[len, t, d]} radius={t / 2 - 0.001} smoothness={6} position={[dir * off, rise, 0]} rotation={[0, 0, dir * angle]}>
        <Ink />
      </RoundedBox>
      <RoundedBox args={[len, t, d]} radius={t / 2 - 0.001} smoothness={6} position={[dir * off, -rise, 0]} rotation={[0, 0, -dir * angle]}>
        <Ink />
      </RoundedBox>
    </group>
  );

  return (
    <group scale={1.05}>
      {chevron(1, -1.55)}
      {chevron(-1, 1.55)}
      <RoundedBox args={[1.95, t, d]} radius={t / 2 - 0.001} smoothness={6} rotation={[0, 0, 1.2]}>
        <Accent state={state} />
      </RoundedBox>
    </group>
  );
}

/* ------------------------------------------------------------------ game */

/** A pillowy controller: extruded silhouette, d-pad, face buttons, sticks. */
function GameIcon({ state }: { state: IconState }) {
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.9, 0.7);
    s.lineTo(0.9, 0.7);
    s.bezierCurveTo(1.45, 0.7, 1.6, 0.35, 1.68, -0.1);
    s.bezierCurveTo(1.78, -0.6, 1.72, -1.05, 1.38, -1.08);
    s.bezierCurveTo(1.1, -1.1, 0.95, -0.75, 0.7, -0.45);
    s.lineTo(-0.7, -0.45);
    s.bezierCurveTo(-0.95, -0.75, -1.1, -1.1, -1.38, -1.08);
    s.bezierCurveTo(-1.72, -1.05, -1.78, -0.6, -1.68, -0.1);
    s.bezierCurveTo(-1.6, 0.35, -1.45, 0.7, -0.9, 0.7);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, ...bevel(0.1, 0.14, 8) });
    g.center();
    return g;
  }, []);

  // Front face of the centred body: half of depth + both bevels.
  const front = (0.36 + 0.28) / 2;
  const buttons: [number, number, boolean][] = [
    [0.95, 0.3, true],
    [1.17, 0.08, false],
    [0.73, 0.08, false],
    [0.95, -0.14, false],
  ];

  return (
    <group scale={0.86} position={[0, 0.12, 0]}>
      <mesh geometry={body}>
        <Ink />
      </mesh>
      {/* d-pad */}
      <group position={[-0.95, 0.08, front + 0.02]}>
        <RoundedBox args={[0.52, 0.17, 0.1]} radius={0.04}>
          <Paper />
        </RoundedBox>
        <RoundedBox args={[0.17, 0.52, 0.1]} radius={0.04}>
          <Paper />
        </RoundedBox>
      </group>
      {/* face buttons, one in the accent */}
      {buttons.map(([x, y, accent], i) => (
        <mesh key={i} position={[x, y, front + 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.08, 32]} />
          {accent ? <Accent state={state} /> : <Paper />}
        </mesh>
      ))}
      {/* thumbsticks */}
      {[-0.45, 0.45].map((x) => (
        <group key={x} position={[x, -0.3, front]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]}>
            <cylinderGeometry args={[0.15, 0.17, 0.1, 40]} />
            <Ink color={GRAPHITE} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.13, 0.13, 0.03, 40]} />
            <Ink />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------- rig + view */

const ICONS: Record<IconKind, (p: { state: IconState }) => ReactNode> = {
  design: PenIcon,
  code: CodeIcon,
  game: GameIcon,
};

/** Idle sway, a lean toward the pointer on hover, and scale tied to the card's fade-in. */
function Rig({ state, animate, children }: { state: IconState; animate: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const hover = useRef(0);

  useFrame((s, delta) => {
    const g = group.current;
    if (!g) return;
    const el = state.el;
    const opacity = el ? (el.style.visibility === "hidden" ? 0 : Number(el.style.opacity || 1)) : 1;
    hover.current = THREE.MathUtils.damp(hover.current, state.hover, 6, delta);
    const h = hover.current;
    const t = animate ? s.clock.elapsedTime : 0;

    const ry = -0.38 + Math.sin(t * 0.55) * 0.22 + state.x * 0.7 * h;
    const rx = 0.14 + Math.cos(t * 0.45) * 0.07 + state.y * 0.45 * h;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 4, delta);
    const scale = (0.55 + 0.45 * opacity) * (1 + h * 0.08);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale, 6, delta));
    g.visible = opacity > 0.01;
  });

  return <group ref={group}>{children}</group>;
}

function Lights() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 4, 4]} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={3} color="#2ee59d" position={[4, -1, 2]} scale={3} />
      <Lightformer form="rect" intensity={1} position={[0, -4, -4]} scale={[10, 2, 1]} />
    </Environment>
  );
}

/** Placed inside a card: an empty div the shared canvas paints this icon into. */
export function IconView({
  kind,
  state,
  index,
  animate,
  className,
}: {
  kind: IconKind;
  state: IconState;
  index: number;
  animate: boolean;
  className?: string;
}) {
  const Icon = ICONS[kind];
  return (
    <View className={className} index={index}>
      <PerspectiveCamera makeDefault position={[0, 0, 6.5]} fov={32} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <Float speed={animate ? 1.4 : 0} rotationIntensity={animate ? 0.25 : 0} floatIntensity={animate ? 0.5 : 0}>
        <Rig state={state} animate={animate}>
          <Icon state={state} />
        </Rig>
      </Float>
      <Lights />
    </View>
  );
}

/** Wipes the whole canvas each frame, so nothing lingers where a card used to be. */
function Clear() {
  useFrame(({ gl }) => {
    gl.setScissorTest(false);
    gl.clear(true, true);
  }, 0);
  return null;
}

/**
 * The one canvas, fixed over the viewport and click-through. It only runs
 * while `watch` (the cards' grid) is near the screen, and hides otherwise.
 */
export function IconsCanvas({ watch }: { watch: RefObject<HTMLElement | null> }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = watch.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "150px" });
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[5]" style={{ visibility: active ? "visible" : "hidden" }} aria-hidden>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <Clear />
        <View.Port />
      </Canvas>
    </div>
  );
}
