'use client';
import { useEffect } from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'spline-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { url?: string }, HTMLElement>;
    }
  }
}

export default function SplineHero() {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@splinetool/viewer@1.12.88/build/spline-viewer.js';
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, []);

  return (
    <spline-viewer
      url="https://prod.spline.design/s-vRV177O38AfnY4/scene.splinecode"
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none',
        animation: 'dt-fade-in 1.2s ease 1s both',
      }}
    />
  );
}
