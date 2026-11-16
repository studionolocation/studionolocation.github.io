'use client';

import { useEffect, useRef } from 'react';
import { useMovimento, useSuFrame } from '@/lib/motore';
import { avanzaOnde, FRAME, ondeIniziali, type StatoOnde } from '@/lib/movimento';

// Fondo animato (prototipo initBackground, righe 621–709): campo di onde nei toni dell'accento più una
// pozza di luce calda. Si alza scrollando e rientra da solo. Con movimento ridotto: un solo fotogramma.
const ACCENTO = [125, 42, 64] as const; // #7D2A40
const LINEE = 9;

export function SfondoOnde() {
  const rif = useRef<HTMLCanvasElement>(null);
  const stato = useRef<StatoOnde | null>(null);
  const dimensioni = useRef({ w: 0, h: 0 });
  const movimento = useMovimento();

  const disegna = (dt = FRAME) => {
    const cv = rif.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const { w, h } = dimensioni.current;
    if (!w || !h) return;
    const y = window.scrollY || 0;
    const s = (stato.current = avanzaOnde(stato.current ?? ondeIniziali(y), y, document.documentElement.scrollHeight, h, dt));
    const [r, g, b] = ACCENTO;
    const colore = (a: number) => `rgba(${r},${g},${b},${a.toFixed(3)})`;

    ctx.clearRect(0, 0, w, h);
    const gx = w * (0.28 + Math.sin(s.tempo * 0.6) * 0.22);
    const gy = h * (0.18 + s.bagliore * 0.7);
    const pozza = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.62);
    pozza.addColorStop(0, colore(0.17 + s.energia * 0.09));
    pozza.addColorStop(1, colore(0));
    ctx.fillStyle = pozza;
    ctx.fillRect(0, 0, w, h);

    // fusione additiva: le linee brillano sul fondo scuro invece di sporcarlo
    ctx.globalCompositeOperation = 'lighter';
    const passo = Math.max(5, Math.round(w / 220));
    for (let i = 0; i < LINEE; i++) {
      const k = i / (LINEE - 1);
      const cy = h * (0.1 + k * 0.82);
      const fase = s.tempo * (0.7 + i * 0.16) + i * 1.7;
      const amp = h * (0.018 + 0.05 * Math.sin(k * Math.PI)) * (0.9 + s.energia * 3);
      const alfa = (0.09 + 0.16 * Math.sin(k * Math.PI)) * (0.55 + s.energia * 0.9);
      ctx.beginPath();
      for (let x = -passo; x <= w + passo; x += passo) {
        const n = x / w;
        const yy = cy + Math.sin(n * 5.2 + fase) * amp + Math.sin(n * 11.7 - fase * 1.35) * amp * 0.42 + Math.sin(n * 2.3 + fase * 0.55) * amp * 0.7;
        if (x <= -passo) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = colore(alfa);
      ctx.lineWidth = i % 3 === 0 ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  useEffect(() => {
    const cv = rif.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const ridimensiona = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      dimensioni.current = { w, h };
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!movimento) disegna();
    };
    ridimensiona();
    window.addEventListener('resize', ridimensiona, { passive: true });
    return () => window.removeEventListener('resize', ridimensiona);
  }, [movimento]);

  useSuFrame((_ora, dt) => disegna(dt), movimento);

  return <canvas ref={rif} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
