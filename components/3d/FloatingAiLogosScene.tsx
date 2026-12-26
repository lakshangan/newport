'use client';

import React, { type FC, type ReactNode, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Html, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '@/hooks/useInView';
import { useDeferredCanvas } from '@/hooks/useDeferredCanvas';
import { antigravityGeometry, claudeGeometry, geminiGeometry, openaiGeometry } from './logoGeometry';
import { SceneBoundary } from './SceneBoundary';
import { WarmCanvas } from './WarmCanvas';

type Vec3 = [number, number, number];

/* -------------------------------------------------------------------------- */
/*  Logos                                                                     */
/* -------------------------------------------------------------------------- */

/** One floating logo and its caption. It sways around its front, so the logo always stays readable. */
const Logo: FC<{ label: string; position: Vec3; phase: number; children: ReactNode }> = ({
  label,
  position,
  phase,
  children,
}) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current.rotation.y = Math.sin(t * 0.5 + phase) * 0.42;
    ref.current.rotation.x = Math.cos(t * 0.38 + phase) * 0.16;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.45} position={position}>
      <group ref={ref}>{children}</group>
      <Html center position={[0, -0.88, 0]} className="pointer-events-none select-none">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{label}</span>
      </Html>
    </Float>
  );
};

const Claude3D: FC<{ position: Vec3 }> = ({ position }) => {
  const geo = useMemo(() => claudeGeometry(), []);
  const spin = useRef<THREE.Mesh>(null!);
  useFrame((_, delta) => {
    spin.current.rotation.z -= delta * 0.12;
  });
  return (
    <Logo label="Claude" position={position} phase={0}>
      <mesh ref={spin} geometry={geo}>
        <meshPhysicalMaterial
          color="#D97757"
          metalness={0.22}
          roughness={0.28}
          clearcoat={0.85}
          clearcoatRoughness={0.14}
        />
      </mesh>
    </Logo>
  );
};

const Antigravity3D: FC<{ position: Vec3 }> = ({ position }) => {
  const geo = useMemo(() => antigravityGeometry(), []);
  const orbit = useRef<THREE.Group>(null!);
  useFrame((_, delta) => {
    orbit.current.rotation.z += delta * 0.45;
  });
  return (
    <Logo label="Antigravity" position={position} phase={1}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial
          vertexColors
          metalness={0.2}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </mesh>
      <group rotation={[Math.PI * 0.42, -0.18, 0.15]} position={[0, -0.06, -0.08]}>
        <group ref={orbit}>
          <mesh>
            <torusGeometry args={[0.84, 0.012, 20, 128]} />
            <meshStandardMaterial color="#E9ECF2" metalness={1} roughness={0.14} />
          </mesh>
          <mesh position={[0.84, 0, 0]}>
            <sphereGeometry args={[0.044, 28, 28]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#DCE8FF"
              emissiveIntensity={0.45}
              metalness={0.6}
              roughness={0.1}
            />
          </mesh>
        </group>
      </group>
    </Logo>
  );
};

const Gemini3D: FC<{ position: Vec3 }> = ({ position }) => {
  const geo = useMemo(() => geminiGeometry(), []);
  return (
    <Logo label="Gemini" position={position} phase={2}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial
          vertexColors
          metalness={0.22}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
    </Logo>
  );
};

const ChatGPT3D: FC<{ position: Vec3 }> = ({ position }) => {
  const geo = useMemo(() => openaiGeometry(), []);
  const spin = useRef<THREE.Mesh>(null!);
  useFrame((_, delta) => {
    spin.current.rotation.z -= delta * 0.12;
  });
  return (
    <Logo label="ChatGPT" position={position} phase={3}>
      <mesh ref={spin} geometry={geo}>
        <meshStandardMaterial color="#F5F3EF" metalness={1} roughness={0.16} />
      </mesh>
    </Logo>
  );
};

/** A rounded bar between two points, for the terminal prompt. */
const Stroke: FC<{ from: [number, number]; to: [number, number]; color: string; glow: number }> = ({
  from,
  to,
  color,
  glow,
}) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  return (
    <mesh
      position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.135]}
      rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}
    >
      <capsuleGeometry args={[0.036, Math.hypot(dx, dy), 8, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.3} />
    </mesh>
  );
};

const Codex3D: FC<{ position: Vec3 }> = ({ position }) => {
  const cursor = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    cursor.current.visible = clock.elapsedTime % 1.2 < 0.75;
  });
  return (
    <Logo label="Codex" position={position} phase={4}>
      <RoundedBox args={[1.04, 0.9, 0.22]} radius={0.12} smoothness={8}>
        <meshStandardMaterial color="#3A404E" metalness={0.9} roughness={0.24} />
      </RoundedBox>
      {/* Glass screen set into the machined titanium body */}
      <RoundedBox args={[0.88, 0.74, 0.055]} radius={0.04} smoothness={6} position={[0, 0, 0.095]}>
        <meshPhysicalMaterial color="#11141C" roughness={0.18} clearcoat={0.9} clearcoatRoughness={0.08} />
      </RoundedBox>
      <Stroke from={[-0.26, 0.15]} to={[-0.08, 0]} color="#34E3A0" glow={0.7} />
      <Stroke from={[-0.26, -0.15]} to={[-0.08, 0]} color="#34E3A0" glow={0.7} />
      <group ref={cursor}>
        <Stroke from={[0.06, -0.15]} to={[0.26, -0.15]} color="#F4F1EC" glow={0.35} />
      </group>
    </Logo>
  );
};

/* -------------------------------------------------------------------------- */
/*  Scene                                                                     */
/* -------------------------------------------------------------------------- */

/** Softboxes the logos reflect, rendered once into a small cube map. */
const Studio: FC = () => (
  <Environment resolution={256} frames={1}>
    <Lightformer form="rect" intensity={3.2} color="#FFFFFF" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
    <Lightformer form="rect" intensity={2.6} color="#FFF1E4" position={[-6, 1.5, 3]} rotation-y={Math.PI / 2.4} scale={[2.2, 7, 1]} />
    <Lightformer form="rect" intensity={2.2} color="#DCE8FF" position={[6, 1, 3]} rotation-y={-Math.PI / 2.4} scale={[2.2, 7, 1]} />
    <Lightformer form="rect" intensity={0.9} color="#FFFFFF" position={[0, 3, 8]} rotation-y={Math.PI} scale={[9, 2.4, 1]} />
    <Lightformer form="rect" intensity={1.6} color="#E88053" position={[0, -5, 1]} rotation-x={-Math.PI / 2} scale={[9, 3, 1]} />
  </Environment>
);

function PerimeterRig() {
  const rigRef = useRef<THREE.Group>(null!);
  const { viewport } = useThree();

  // Scale positions proportionally so logos stay strictly in the outer perimeter
  const xSpan = Math.min(4.8, Math.max(3.4, viewport.width * 0.39));
  const ySpan = Math.min(2.15, Math.max(1.65, viewport.height * 0.34));

  useFrame((state, delta) => {
    rigRef.current.rotation.y = THREE.MathUtils.damp(rigRef.current.rotation.y, state.pointer.x * 0.08, 4, delta);
    rigRef.current.rotation.x = THREE.MathUtils.damp(rigRef.current.rotation.x, -state.pointer.y * 0.06, 4, delta);
  });

  return (
    <group ref={rigRef}>
      <Claude3D position={[-xSpan, ySpan, -0.4]} />
      <Antigravity3D position={[xSpan, ySpan * 0.96, -0.3]} />
      <Gemini3D position={[-xSpan * 0.95, -ySpan, -0.4]} />
      <ChatGPT3D position={[xSpan * 1.05, 0.05, -0.7]} />
      <Codex3D position={[xSpan * 0.92, -ySpan, -0.35]} />
    </group>
  );
}

export const FloatingAiLogosScene: React.FC = () => {
  const { ref, inView } = useInView<HTMLDivElement>('250px');
  const mountCanvas = useDeferredCanvas(0);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden md:block">
      {mountCanvas && <SceneBoundary><WarmCanvas
        active={inView}
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NeutralToneMapping, // keeps the brand colours saturated
        }}
        dpr={[1, 1.75]}
      >
        <Studio />
        <directionalLight position={[4, 6, 6]} intensity={1.3} color="#FFF6EC" />
        <directionalLight position={[-5, 2, -4]} intensity={1.6} color="#BFD3FF" />
        <PerimeterRig />
      </WarmCanvas></SceneBoundary>}
    </div>
  );
};
