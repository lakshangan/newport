import React from 'react';
import Image from 'next/image';
import { DESKTOP_PORTRAIT_SRC } from '@/lib/heroImages';
import { ResumeDownloadButton } from '@/components/ui/ResumeDownloadButton';
import './transmission.css';

/** The desktop hero without its 3D engine. Shared by the server HTML and the live hero. */

/** The photo behind the canvas. It is the whole picture when WebGL is missing or motion is reduced. */
export const HeroPortrait: React.FC = () => (
  <Image
    src={DESKTOP_PORTRAIT_SRC}
    alt=""
    fill
    unoptimized // same file and CORS mode as the preload link and the WebGL texture: one download
    crossOrigin="anonymous"
    className="tx-portrait"
  />
);

export const HeroBio: React.FC = () => (
  <div className="tx-bio-panel" role="region" aria-label="About summary">
    <div className="tx-bio-spotlight" aria-hidden="true" />
    <div className="tx-bio-header">
      <span className="tx-bio-tag">ABOUT</span>
      <span className="tx-bio-dot" aria-hidden="true" />
    </div>
    <p className="tx-bio-text">
      I build full-stack web apps, AI tools, and Web3 products—focused on fast interfaces, clean architecture, and things people actually enjoy using.
    </p>
    <div className="tx-bio-divider" aria-hidden="true" />
    <div className="tx-bio-footer">
      <a href="#contact" className="tx-bio-link">
        Get in touch
      </a>
      <ResumeDownloadButton variant="hero" />
    </div>
  </div>
);

export const HeroName: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div className="tx-name-panel-left">
    <h1 className="tx-techtext-container" aria-label="Lakshan Ganesan">
      {children ?? <span className="tx-name-static">LAKSHAN G</span>}
    </h1>
    <div className="tx-name-meta">
      <span>FULL STACK DEVELOPER • AI &amp; WEB3</span>
    </div>
  </div>
);

/** What the server sends, and what shows until the interactive hero has loaded. */
export const HeroStatic: React.FC = () => (
  <div className="tx-root" data-status="loading">
    <section className="tx-track" aria-label="Introduction">
      <div className="tx-stage">
        <HeroPortrait />
        <HeroName />
        <HeroBio />
      </div>
    </section>
  </div>
);
