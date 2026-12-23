'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { canUse3D } from '@/lib/gpu';
import { useInView } from '@/hooks/useInView';
import { useDeferredCanvas } from '@/hooks/useDeferredCanvas';
import { SceneBoundary } from './SceneBoundary';

interface IphoneDuoModelProps {
  isOpen: boolean;
}

function IphoneDuoModel({ isOpen }: IphoneDuoModelProps) {
  const group = useRef<THREE.Group>(null!);
  const { scene, animations } = useGLTF('/models/apple_iphone_duo_fold_star_white.glb');
  const { actions, names } = useAnimations(animations, group);
  const currentTimeRef = useRef(isOpen ? 0 : 1.92);

  useEffect(() => {
    // Prevent SkinnedMesh bone animation from being falsely frustum-culled
    // and replace the built-in desert wallpaper with a clean dark OLED screen
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.frustumCulled = false;

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshStandardMaterial;
          if (std.name === 'C_StarWhite_Screen_Inner' || mesh.name === 'Front_Screen') {
            std.map = null;
            std.emissiveMap = null;
            std.color.set('#09090B');
            std.emissive.set('#070709');
            std.roughness = 0.18;
            std.metalness = 0.05;
            std.envMapIntensity = 0.4;
            std.needsUpdate = true;
          } else if (std.isMeshStandardMaterial) {
            // Enhance metallic & glass frame reflections so edges read like brushed titanium
            std.envMapIntensity = 1.65;
            if (std.metalness > 0.4 && std.roughness > 0.35) {
              std.roughness = 0.28;
            }
            std.needsUpdate = true;
          }
        });
      }
    });
  }, [scene]);

  useEffect(() => {
    const clipName = names[0] || 'open-close';
    const action = actions[clipName];
    if (!action) return;
    action.reset();
    action.play();
    action.paused = true;
    action.time = currentTimeRef.current;
  }, [actions, names]);

  useFrame((state, delta) => {
    const clipName = names[0] || 'open-close';
    const action = actions[clipName];
    if (action) {
      const targetTime = isOpen ? 0 : 1.92;
      currentTimeRef.current = THREE.MathUtils.damp(currentTimeRef.current, targetTime, 4.5, delta);
      action.time = currentTimeRef.current;
    }

    if (group.current) {
      const targetY = state.pointer.x * 0.24 + (isOpen ? 0 : 0.45);
      const targetX = -state.pointer.y * 0.14 + (isOpen ? 0.05 : 0.16);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, delta);
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} scale={21} position={[0, -1.08, 0]} />
    </group>
  );
}

/** A plain phone frame, so the challenge still has something to sit in without 3D. */
const FlatPhone: React.FC<{ isOpen: boolean }> = ({ isOpen }) => (
  <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
    <div
      className={`h-[82%] rounded-[34px] border border-white/20 bg-gradient-to-br from-[#1b1a1c] via-[#0f0f12] to-[#0a0a0c] shadow-[0_30px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] transition-[width] duration-500 ${
        isOpen ? 'w-[88%] max-w-[470px]' : 'w-[230px]'
      }`}
    />
  </div>
);

export const IphoneDuoFoldScene: React.FC<{ isOpen: boolean }> = ({ isOpen }) => {
  const { ref, inView } = useInView<HTMLDivElement>('300px');
  // The model is 6 MB: fetch it a couple of screens ahead rather than with the page
  const { ref: nearRef, inView: near } = useInView<HTMLDivElement>('2500px');
  const heroDone = useDeferredCanvas(2);
  const [mountCanvas, setMountCanvas] = useState(false);
  const [flat, setFlat] = useState(false);

  useEffect(() => setFlat(!canUse3D()), []);
  useEffect(() => {
    if (heroDone && near) setMountCanvas(true);
  }, [heroDone, near]);

  return (
    <div ref={nearRef} className="w-full h-full">
    <div ref={ref} className="w-full h-full">
      {flat && <FlatPhone isOpen={isOpen} />}
      {mountCanvas && <SceneBoundary fallback={<FlatPhone isOpen={isOpen} />}><Canvas
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 4.6], fov: 38 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={[1, 2]}
      >
        {/* Local procedural studio environment (no external HDR fetch) for smooth titanium frame highlights */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFF8F0"
            position={[0, 5, 2]}
            rotation={[Math.PI / 2.2, 0, 0]}
            scale={[12, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFE0CC"
            position={[-6, 1, 3]}
            rotation={[0, Math.PI / 2.4, 0]}
            scale={[3, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#E8EFFA"
            position={[6, 0.5, 3]}
            rotation={[0, -Math.PI / 2.4, 0]}
            scale={[3, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#F2EFE9"
            position={[0, -4.5, 4]}
            rotation={[-Math.PI / 2.5, 0, 0]}
            scale={[10, 3, 1]}
          />
        </Environment>

        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#FFF8F0', '#181615', 0.85]} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color="#FFF8F0" />
        <directionalLight position={[-5, 2, 4]} intensity={1.1} color="#FFD8C2" />
        <directionalLight position={[0, -4, 3]} intensity={0.7} color="#F2EFE9" />

        <Suspense fallback={null}>
          <IphoneDuoModel isOpen={isOpen} />
        </Suspense>
      </Canvas></SceneBoundary>}
    </div>
    </div>
  );
};
