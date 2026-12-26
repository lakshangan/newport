'use client';

import React from 'react';

/**
 * React Three Fiber rethrows WebGL failures during render. Without a boundary above it that
 * unmounts the entire page, so every <Canvas> must sit inside one of these.
 */
export class SceneBoundary extends React.Component<
  { fallback?: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[scene] 3D is unavailable here', error);
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
