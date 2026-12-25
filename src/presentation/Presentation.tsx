import { useCallback, useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Maximize, Minimize, Printer, Grid2X2, X, Keyboard } from 'lucide-react';
import { ScaledSlide } from './SlideLayout';
import { nextIndex, slideIndex, type Deck, type DeckSearch } from './types';

export function Presentation({ deck, search, onSlideChange }: { deck: Deck; search: DeckSearch; onSlideChange: (id: string) => void }) {
  const shownDay = deck.displayDay ?? deck.day;
  const hydrated = useHydrated();
  const index = slideIndex(deck.slides, search.slide);
  const current = deck.slides[index];
  const [fullscreen, setFullscreen] = useState(false);
  const [overview, setOverview] = useState(false);
  const [shortcuts, setShortcuts] = useState(false);
  const [idle, setIdle] = useState(false);
  const [notice, setNotice] = useState('');
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const go = useCallback((action: 'next' | 'previous' | 'first' | 'last') => {
    const slide = deck.slides[nextIndex(index, deck.slides.length, action)];
    if (slide && slide.id !== current?.id) onSlideChange(slide.id);
  }, [deck, index, current?.id, onSlideChange]);
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { setNotice('Full screen is unavailable in this browser. Open this day’s link in a new tab to present.'); }
  }, []);
  useEffect(() => {
    document.title = `${index + 1}/${deck.slides.length} — Day ${shownDay} · ${current?.title ?? deck.title}`;
  }, [deck, index, current]);
  useEffect(() => {
    const handler = () => { setFullscreen(Boolean(document.fullscreenElement)); setIdle(false); };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (search.print || e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)))) return;
      if (e.key === 'Escape') { setOverview(false); setShortcuts(false); return; }
      if (overview || shortcuts) return;
      const actions = { ArrowRight: 'next', ArrowLeft: 'previous', ' ': 'next', Home: 'first', End: 'last' } as const;
      const action = actions[e.key as keyof typeof actions];
      if (action) { e.preventDefault(); go(action); }
      if (e.key.toLowerCase() === 'f' || e.key === 'F5') { e.preventDefault(); void toggleFullscreen(); }
      if (e.key.toLowerCase() === 'g') setOverview(true);
      if (e.key === '?') setShortcuts(true);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [go, search.print, overview, shortcuts, toggleFullscreen]);
  useEffect(() => () => { if (idleTimer.current) clearTimeout(idleTimer.current); }, []);
  useEffect(() => {
    if (!search.print || !hydrated) return;
    let cancelled = false;
    async function print() {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images).map(img => img.decode().catch(() => undefined)));
      if (!cancelled) window.print();
    }
    void print();
    return () => { cancelled = true; };
  }, [search.print, hydrated]);
  function wake() {
    setIdle(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 3000);
  }
  function exportPdf() { window.open(`${window.location.pathname}?print=true`, '_blank', 'noopener,noreferrer'); }
  if (!current) return null;
  if (search.print) return <main className="print-deck"><div className="print-instructions"><p>Day {shownDay} · In the print dialog, choose “Save as PDF” and enable background graphics.</p><button onClick={() => window.print()}>Print / Save as PDF</button></div>{deck.slides.map((slide, i) => { const Component = slide.component; return <div className="print-slide" key={slide.id}><Component day={deck.day} number={i + 1} total={deck.slides.length} /></div>; })}</main>;
  const CurrentSlide = current.component;
  return <main className={`presentation ${fullscreen ? 'is-fullscreen' : ''} ${fullscreen && idle ? 'is-idle' : ''}`} onPointerMove={wake}>
    <div className="deck-topline"><span>ITI <span className="topline-separator">/</span> JavaScript</span><span className="day-label">DAY {String(shownDay).padStart(2, '0')}</span></div>
    <div className="presentation-stage" onTouchStart={e => { const t = e.touches[0]; if (t) touch.current = { x: t.clientX, y: t.clientY }; }} onTouchEnd={e => { const start = touch.current; const end = e.changedTouches[0]; touch.current = null; if (start && end && Math.abs(end.clientX - start.x) > 50 && Math.abs(end.clientX - start.x) > Math.abs(end.clientY - start.y)) go(end.clientX < start.x ? 'next' : 'previous'); }}>
      <ScaledSlide><div className="slide-transition" key={current.id}><CurrentSlide day={deck.day} number={index + 1} total={deck.slides.length} /></div></ScaledSlide>
    </div>
    <div className="navigation-hint"><span><kbd>←</kbd><kbd>→</kbd> to navigate</span><span>Swipe to navigate on touch screens</span></div>
    <footer className="presentation-toolbar">
      <div className="deck-progress" role="progressbar" aria-label={`Day ${shownDay} progress`} aria-valuemin={0} aria-valuemax={deck.slides.length} aria-valuenow={index + 1}><div style={{ width: `${((index + 1) / deck.slides.length) * 100}%` }} /></div>
      <div className="toolbar-left"><button className="icon-button" aria-label="Previous slide" disabled={index === 0 || !hydrated} onClick={() => go('previous')}><ArrowLeft size={18} /></button><button className="icon-button" aria-label="Next slide" disabled={index === deck.slides.length - 1 || !hydrated} onClick={() => go('next')}><ArrowRight size={18} /></button><span className="toolbar-divider" /><button className="icon-button" aria-label="Slide overview" onClick={() => setOverview(true)}><Grid2X2 size={17} /></button></div>
      <div className="slide-count" aria-live="polite"><span>{String(index + 1).padStart(2, '0')}</span><span className="count-divider">/</span>{String(deck.slides.length).padStart(2, '0')}</div>
      <div className="toolbar-right"><button className="icon-button shortcut-button" aria-label="Keyboard shortcuts" onClick={() => setShortcuts(true)}><Keyboard size={18} /></button><button className="toolbar-button" onClick={exportPdf} aria-label="Print / PDF"><Printer size={16} /><span>Print / PDF</span></button>{hydrated && <button className="toolbar-button present-button" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? 'Exit full screen' : 'Present (F)'}>{fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}<span>{fullscreen ? 'Exit' : 'Present'}</span><kbd>F</kbd></button>}</div>
    </footer>
    {notice && <div className="notice" role="status">{notice}<button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={16} /></button></div>}
    {(overview || shortcuts) && <div className="modal-backdrop" onClick={() => { setOverview(false); setShortcuts(false); }}><section className="deck-dialog" role="dialog" aria-modal="true" aria-label={overview ? `Day ${shownDay} slide overview` : 'Keyboard shortcuts'} onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Tab') { const buttons = Array.from(e.currentTarget.querySelectorAll('button')); const first = buttons[0]; const last = buttons.at(-1); if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); } } }}>
      <header><div><span className="dialog-kicker">DAY {String(shownDay).padStart(2, '0')}</span><h2>{overview ? 'Your presentation' : 'Keyboard shortcuts'}</h2></div><button autoFocus className="icon-button" aria-label="Close dialog" onClick={() => { setOverview(false); setShortcuts(false); }}><X size={20} /></button></header>
      {overview ? <div className="overview-grid">{deck.slides.map((slide, i) => { const Component = slide.component; return <button className={`overview-item ${i === index ? 'is-current' : ''}`} key={slide.id} onClick={() => { onSlideChange(slide.id); setOverview(false); }} aria-label={`Go to slide ${i + 1}: ${slide.title}`}><div className="overview-thumbnail"><ScaledSlide><Component day={deck.day} number={i + 1} total={deck.slides.length} /></ScaledSlide></div><div className="overview-caption"><span>{String(i + 1).padStart(2, '0')}</span>{slide.title}</div></button>; })}</div> : <div className="shortcuts-list">{[['← / →', 'Previous / next slide'], ['Home / End', 'First / last slide'], ['Space', 'Next slide'], ['F / F5', 'Full-screen presentation'], ['G', 'Slide overview'], ['Esc', 'Close dialog / exit full screen']].map(([key, text]) => <div key={key}><span>{text}</span><kbd>{key}</kbd></div>)}</div>}
    </section></div>}
  </main>;
}
