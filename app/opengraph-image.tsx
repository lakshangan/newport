import { ImageResponse } from 'next/og';
import { OG_IMAGE, SITE_URL } from '@/lib/site';

export const alt = OG_IMAGE.alt;
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = 'image/png';

/** The card shown when the site is shared. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          color: '#F2EFE9',
          backgroundColor: '#080808',
          backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(224,109,67,0.45), rgba(8,8,8,0) 55%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 28, color: '#FFA266' }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, marginRight: 18, backgroundColor: '#E06D43' }} />
          Portfolio
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 116, letterSpacing: -4, lineHeight: 1 }}>Lakshan Ganesan</div>
          <div style={{ marginTop: 28, fontSize: 42, color: '#CFCBC4' }}>Full Stack Developer, AI &amp; Web3</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(255,255,255,0.15)',
            paddingTop: 28,
            fontSize: 28,
            color: '#CFCBC4',
          }}
        >
          <div>Web apps, smart contracts and AI tools</div>
          <div>{new URL(SITE_URL).host}</div>
        </div>
      </div>
    ),
    size
  );
}
