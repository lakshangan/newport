'use client';

import { useEffect, useState } from 'react';
import { canUse3D } from '@/lib/gpu';
import { onHeroSettled } from '@/lib/heroReveal';

/**
 * Holds back a below-the-fold 3D canvas until the hero intro has landed, then lets it start in an
 * idle moment. `order` staggers the canvases so they don't all compile shaders at once.
 * Stays false where 3D can't run.
 */
export function useDeferredCanvas(order: number) {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (!canUse3D()) return;
    let timer: ReturnType<typeof setTimeout>;
    let idle = 0;
    const off = onHeroSettled(() => {
      timer = setTimeout(() => {
        if ('requestIdleCallback' in window) {
          idle = window.requestIdleCallback(() => setMount(true), { timeout: 600 });
        } else setMount(true);
      }, 150 + order * 450);
    });
    return () => {
      off();
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [order]);

  return mount;
}
