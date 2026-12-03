'use client';

import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '@/hooks/useInView';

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
      <primitive object={scene} scale={19.5} position={[0, -1.12, 0]} />
    </group>
  );
}

export const IphoneDuoFoldScene: React.FC<{ isOpen: boolean }> = ({ isOpen }) => {
  const { ref, inView } = useInView<HTMLDivElement>('300px');

  return (
    <div ref={ref} className="w-full h-full">
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 4.5], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={1.1} />
        <hemisphereLight args={['#FFF8F0', '#1A1816', 1.2]} />
        <directionalLight position={[4, 6, 5]} intensity={2.4} color="#FFF8F0" />
        <directionalLight position={[-5, 2, 4]} intensity={1.4} color="#E06D43" />
        <directionalLight position={[0, -4, 3]} intensity={0.9} color="#F2EFE9" />
        <pointLight position={[0, 1.5, 4]} intensity={1.5} color="#FFFFFF" />

        <Suspense fallback={null}>
          <IphoneDuoModel isOpen={isOpen} />
        </Suspense>
      </Canvas>
    </div>
  );
};

useGLTF.preload('/models/apple_iphone_duo_fold_star_white.glb');
