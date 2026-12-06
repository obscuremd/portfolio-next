"use client";

import { Center, Environment, Float, Lightformer, RoundedBox, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

export type SceneControl = {
  /** 0 → 1 as the hero scrolls away. Written by a GSAP ScrollTrigger. */
  scroll: number;
  /** 0 → 1 intro progress. Written by the hero timeline. */
  intro: number;
};

const INK = new THREE.Color("#141414");
const ACCENT = new THREE.Color("#2ee59d");

/** Keycap-like blocks: "building" made literal. Positions are hand-placed. */
const BLOCKS: { p: [number, number, number]; s: number; r: [number, number, number]; accent?: boolean }[] = [
  { p: [0, 0.1, 0], s: 1.45, r: [0.5, 0.6, 0.1] },
  { p: [1.55, 1.05, -0.6], s: 0.85, r: [0.2, -0.4, 0.3] },
  { p: [-1.45, 0.85, 0.35], s: 0.95, r: [-0.3, 0.8, -0.2] },
  { p: [1.05, -1.25, 0.6], s: 0.8, r: [0.6, 0.2, 0.5], accent: true },
  { p: [-0.95, -1.2, -0.5], s: 0.7, r: [-0.5, -0.3, 0.2] },
  { p: [2.05, -0.15, 0.9], s: 0.5, r: [0.1, 0.9, -0.4] },
  { p: [-2.05, -0.2, -1], s: 0.55, r: [0.7, -0.6, 0.3] },
];

function Blocks({ animate }: { animate: boolean }) {
  return (
    <>
      {BLOCKS.map((b, i) => (
        <Float
          key={i}
          speed={animate ? 1 + i * 0.15 : 0}
          rotationIntensity={animate ? 0.6 : 0}
          floatIntensity={animate ? 0.8 : 0}
        >
          <RoundedBox args={[b.s, b.s, b.s * 0.82]} radius={b.s * 0.16} smoothness={6} position={b.p} rotation={b.r}>
            <meshPhysicalMaterial
              color={b.accent ? ACCENT : INK}
              roughness={b.accent ? 0.25 : 0.32}
              metalness={b.accent ? 0.1 : 0.55}
              clearcoat={1}
              clearcoatRoughness={0.15}
              emissive={b.accent ? ACCENT : INK}
              emissiveIntensity={b.accent ? 0.25 : 0}
            />
          </RoundedBox>
        </Float>
      ))}
    </>
  );
}

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const fitted = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3()).length() || 1;
    clone.scale.setScalar(5 / size);
    return clone;
  }, [scene]);
  return (
    <Center>
      <primitive object={fitted} />
    </Center>
  );
}

function Rig({ control, children, animate }: { control: SceneControl; children: React.ReactNode; animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { invalidate } = useThree();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [invalidate]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const { scroll, intro } = control;
    const t = animate ? state.clock.elapsedTime : 0;
    const targetY = pointer.current.x * 0.45 + t * 0.08 + scroll * 1.2;
    const targetX = pointer.current.y * 0.3 + scroll * 0.4;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, delta);
    const s = (0.65 + intro * 0.35) * (1 - scroll * 0.25);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 4, delta));
    g.position.y = THREE.MathUtils.damp(g.position.y, -scroll * 1.5, 4, delta);
  });

  return <group ref={group}>{children}</group>;
}

function Lights() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 4, 4]} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      <Lightformer form="ring" intensity={3} color="#2ee59d" position={[4, -1, 2]} scale={3} />
      <Lightformer form="rect" intensity={1} position={[0, -4, -4]} scale={[10, 2, 1]} />
    </Environment>
  );
}

export default function Scene({
  control,
  modelUrl,
  animate,
}: {
  control: SceneControl;
  modelUrl?: string | null;
  animate: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering while the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 8.5], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 5, 4]} intensity={1.2} />
        <Suspense fallback={null}>
          <Rig control={control} animate={animate}>
            {modelUrl ? <Model url={modelUrl} /> : <Blocks animate={animate} />}
          </Rig>
          <Lights />
        </Suspense>
      </Canvas>
    </div>
  );
}
