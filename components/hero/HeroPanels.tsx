import TechText from '@/components/ui/TechText';
import { ResumeDownloadButton } from '@/components/ui/ResumeDownloadButton';

/** The hero's two corners: the name on the left, what I do on the right. */
export function HeroPanels() {
  return (
    <>
      {/* Left Down: Developer Name with React Bits TechText wordmark */}
      <div className="tx-name-panel-left" aria-label="Lakshan Ganesan">
        <div className="tx-techtext-container">
          <TechText
            text="LAKSHAN G"
            fontWeight={400}
            fontSize={86}
            letterSpacing={0.04}
            align="left"
            reveal="letter"
            dashLength={4}
            dashGap={2}
            specks={16}
            intro="none"
            clickKick={true}
            draggable={true}
            guides={false}
            sweep={false}
            labels={false}
            color="#F5F5F7"
            accentColor="#FFA266"
            fontFamily="'Bebas Neue', var(--font-display), sans-serif"
            className="font-display"
          />
        </div>
        <div className="tx-name-meta">
          <span>FULL STACK DEVELOPER • AI &amp; WEB3</span>

        </div>
      </div>

      {/* Right Down: what I do, and the resume */}
      <div className="tx-bio-panel" role="region" aria-label="About summary">
        <p className="tx-bio-lead">I build full-stack web apps, AI tools, and Web3 products.</p>
        <p className="tx-bio-text">
          Focused on fast interfaces, clean architecture, and things people actually enjoy using.
        </p>
        <div className="tx-bio-footer">
          <ResumeDownloadButton variant="hero" />
        </div>
      </div>
    </>
  );
}
