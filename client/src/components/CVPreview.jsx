import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, ScanLine } from 'lucide-react';
import CVDocument, { TEMPLATES } from './CVDocument';
import { useCV } from '../context/CVContext';

const A4_PX = 794; // 210mm @ 96dpi
const fitZoom = (el) => Math.max(0.3, Math.min(1.2, (el.clientWidth - 32) / A4_PX));

/** Live A4 preview with zoom, fit, fullscreen and quick template switcher. */
export default function CVPreview() {
  const { cv, updateCV } = useCV();
  const box = useRef(null);
  const manual = useRef(false);
  const [zoom, setZoom] = useState(0.8);
  const [full, setFull] = useState(false);

  const fit = () => {
    manual.current = false;
    if (box.current && box.current.clientWidth > 0) setZoom(fitZoom(box.current));
  };
  const changeZoom = (delta) => {
    manual.current = true;
    setZoom((z) => Math.min(1.6, Math.max(0.3, +(z + delta).toFixed(2))));
  };
  const toggleFull = () => {
    manual.current = false;
    setFull((f) => !f);
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const refit = () => { if (!manual.current && el.clientWidth > 0) setZoom(fitZoom(el)); };
    refit();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', refit);
      return () => window.removeEventListener('resize', refit);
    }
    const ro = new ResizeObserver(refit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [full]);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const Toolbar = (
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-navy-900/90 px-4 py-2.5 backdrop-blur-xl print:hidden">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Template</span>
        <select
          value={cv.settings.template}
          onChange={(e) => updateCV((d) => { d.settings.template = e.target.value; })}
          className="rounded-lg border border-white/15 bg-navy-950 px-2.5 py-1.5 text-xs font-semibold text-ink-primary focus:border-electric focus:outline-none"
          aria-label="Template"
        >
          {Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" className="btn-ghost btn-sm" onClick={() => changeZoom(-0.1)} aria-label="Zoom out">
          <ZoomOut size={15} aria-hidden="true" />
        </button>
        <span className="w-12 text-center text-xs font-semibold tabular-nums text-ink-primary">{Math.round(zoom * 100)}%</span>
        <button type="button" className="btn-ghost btn-sm" onClick={() => changeZoom(0.1)} aria-label="Zoom in">
          <ZoomIn size={15} aria-hidden="true" />
        </button>
        <button type="button" className="btn-ghost btn-sm" onClick={fit} aria-label="Fit to width" title="Fit to width">
          <ScanLine size={15} aria-hidden="true" />
        </button>
        <button type="button" className="btn-ghost btn-sm" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen preview">
          {full ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );

  const Sheet = (
    <div ref={box} className="flex-1 overflow-auto bg-navy-950/90 bg-grid-pattern p-5 sm:p-7">
      <div className="mx-auto w-fit overflow-hidden rounded-lg shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] ring-1 ring-black/10 dark:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.85)] dark:ring-white/15" style={{ zoom }}>
        <CVDocument cv={cv} />
      </div>
      <p className="py-4 text-center text-[11px] text-ink-muted">Grey lines show approximate A4 page breaks.</p>
    </div>
  );

  return (
    <>
      <div className="flex h-full min-h-0 flex-col">{!full && Toolbar}{!full && Sheet}</div>
      {full && createPortal(<div className="fixed inset-0 z-50 flex flex-col bg-navy-950 print:hidden">{Toolbar}{Sheet}</div>, document.body)}
      {createPortal(<CVDocument cv={cv} print />, document.getElementById('print-root'))}
    </>
  );
}
