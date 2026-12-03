'use client';

import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  useAnimations,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';

interface IphoneDuoModelProps {
  isOpen: boolean;
}

function IphoneDuoModel({ isOpen }: IphoneDuoModelProps) {
  const group = useRef<THREE.Group>(null!);
  const { scene, animations } = useGLTF('/models/apple_iphone_duo_fold_star_white.glb');
  const { actions, names } = useAnimations(animations, group);
  const currentTimeRef = useRef(isOpen ? 0 : 1.92);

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
      const targetY = state.pointer.x * 0.24 + (isOpen ? 0 : 0.42);
      const targetX = -state.pointer.y * 0.14 + (isOpen ? 0.04 : 0.16);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, delta);
    }
  });

  return (
    <group ref={group}>
      <Center>
        <primitive object={scene} scale={18.5} />
      </Center>
    </group>
  );
}

export const IphoneDuoFoldScene: React.FC<{ isOpen: boolean }> = ({ isOpen }) => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0.1, 4.6], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFF8F0" />
        <directionalLight position={[-5, 2, 4]} intensity={1.3} color="#E06D43" />
        <directionalLight position={[0, -4, 3]} intensity={0.9} color="#F2EFE9" />
        <pointLight position={[0, 2, 4]} intensity={1.2} color="#FFFFFF" />

        {/* Zero-network procedural studio reflections */}
        <Environment resolution={128}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer form="rect" intensity={2.5} position={[0, 4, 4]} scale={[10, 4, 1]} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.4} position={[-5, 1, 2]} scale={[6, 6, 1]} color="#E06D43" />
            <Lightformer form="rect" intensity={1.8} position={[5, 2, 2]} scale={[6, 6, 1]} color="#F2EFE9" />
          </group>
        </Environment>

        <Suspense fallback={null}>
          <IphoneDuoModel isOpen={isOpen} />
        </Suspense>

        <ContactShadows position={[0, -1.7, 0]} opacity={0.45} scale={6} blur={2.4} far={3} />
      </Canvas>
    </div>
  );
};

useGLTF.preload('/models/apple_iphone_duo_fold_star_white.glb');
