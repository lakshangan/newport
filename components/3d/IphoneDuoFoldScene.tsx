'use client';

import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, ContactShadows, Environment, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface IphoneDuoModelProps {
  isOpen: boolean;
}

function IphoneDuoModel({ isOpen }: IphoneDuoModelProps) {
  const group = useRef<THREE.Group>(null!);
  const { scene, animations } = useGLTF('/models/apple_iphone_duo_fold_star_white.glb');
  const { actions, names } = useAnimations(animations, group);
  const currentTimeRef = useRef(isOpen ? 0 : 1.95);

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
      const targetY = state.pointer.x * 0.22 + (isOpen ? 0 : 0.45);
      const targetX = -state.pointer.y * 0.14 + (isOpen ? 0.04 : 0.14);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 4, delta);
    }
  });

  return (
    <group ref={group}>
      <Center>
        <primitive object={scene} scale={16.5} />
      </Center>
    </group>
  );
}

export const IphoneDuoFoldScene: React.FC<{ isOpen: boolean }> = ({ isOpen }) => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0.15, 4.8], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 5]} intensity={1.9} color="#FFF8F0" />
        <directionalLight position={[-5, 2, 3]} intensity={1.1} color="#E06D43" />
        <spotLight position={[0, 6, -4]} intensity={1.4} color="#FFFFFF" />
        <Environment preset="studio" />
        <IphoneDuoModel isOpen={isOpen} />
        <ContactShadows position={[0, -1.75, 0]} opacity={0.45} scale={6} blur={2.4} far={3} />
      </Canvas>
    </div>
  );
};

useGLTF.preload('/models/apple_iphone_duo_fold_star_white.glb');
