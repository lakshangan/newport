'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { warmUp } from '@/lib/warmUp';

function WarmUp({ onReady }: { onReady: () => void }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    let live = true;
    const ready = () => live && onReady();
    const { gl, scene, camera } = get();
    warmUp(gl, scene, camera).then(ready, ready);
    return () => {
      live = false;
    };
  }, [get, onReady]);
  return null;
}

/**
 * A <Canvas> that only starts drawing once its models have loaded and its shaders are compiled, so
 * a scene arriving mid-scroll doesn't freeze the page. Draws nothing while `active` is false.
 */
export const WarmCanvas: React.FC<
  Omit<React.ComponentProps<typeof Canvas>, 'frameloop'> & { active: boolean }
> = ({ active, children, ...props }) => {
  const [warm, setWarm] = useState(false);
  const [onReady] = useState(() => () => setWarm(true));
  return (
    <Canvas {...props} frameloop={warm && active ? 'always' : 'never'}>
      <Suspense fallback={null}>
        {children}
        {/* Last, so it runs after the models' own effects have set up their materials */}
        <WarmUp onReady={onReady} />
      </Suspense>
    </Canvas>
  );
};
