import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import logo from '../assets/iti-logo.asset.json';
import pattern from '../assets/iti-pattern.asset.json';
import type { SlideProps } from './types';

export function ScaledSlide({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(entry.contentRect.width / 1920, entry.contentRect.height / 1080));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div className="scaled-slide" ref={container}><div className="slide-wrapper" style={{ transform: `scale(${scale})` }}>{children}</div></div>;
}

export function SlideLayout({ children, day, number, total, theme = 'paper', kicker, cover = false }: SlideProps & { children: ReactNode; theme?: 'paper' | 'red' | 'ink'; kicker: string; cover?: boolean }) {
  return <article className={`slide-content slide-${theme}`} aria-label={`Day ${day}, slide ${number} of ${total}`}>
    <header className="slide-header"><span className="slide-kicker">{kicker}</span><div className={`iti-logo ${theme === 'paper' ? 'iti-logo-pill' : ''}`}><img src={logo.url} alt="ITI" width={114} height={62} fetchPriority="high" /></div></header>
    {children}
    {!cover && <div className="slide-footer">JavaScript · Day {day} <span>· {String(number).padStart(2, '0')}</span></div>}
    {theme === 'paper' ? <div className="slide-tagline">People Develop Countries … We Develop P.E.O.P.L.E.</div> : <img className="slide-pattern" src={pattern.url} alt="" width={1920} height={80} />}
  </article>;
}

export function CodePanel({ children, label = 'JavaScript' }: { children: ReactNode; label?: string }) {
  return <div className="slide-code"><div className="slide-kicker code-label">{label}</div><pre className="slide-body slide-mono"><code>{children}</code></pre></div>;
}
export function SlidePanel({ children }: { children: ReactNode }) { return <div className="slide-card">{children}</div>; }
export function TwoColumns({ children }: { children: ReactNode }) { return <div className="slide-columns">{children}</div>; }
