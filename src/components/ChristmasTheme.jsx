import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * Christmas theme window (IST):
 *   Start : 1 Dec 2026, 12:00 AM
 *   End   : 25 Dec 2026, 11:59 PM  → after this the theme disappears automatically.
 * Set FORCE_CHRISTMAS = true to preview it outside the window.
 */
const FORCE_CHRISTMAS = false;
const CHRISTMAS_START = new Date('2026-12-01T00:00:00+05:30');
const CHRISTMAS_END = new Date('2026-12-25T23:59:00+05:30');

export const isChristmasSeason = (date = new Date()) => {
  if (FORCE_CHRISTMAS) return true;
  return date >= CHRISTMAS_START && date <= CHRISTMAS_END;
};

/** React hook: true during the window, flips to false live at the cutoff (even if the page is open). */
export const useChristmasSeason = () => {
  const [active, setActive] = useState(() => isChristmasSeason());
  useEffect(() => {
    if (!active || FORCE_CHRISTMAS) return undefined;
    const ms = CHRISTMAS_END.getTime() - Date.now() + 1000;
    if (ms > 2147483647) return undefined; // setTimeout limit (~24 days)
    const t = setTimeout(() => setActive(false), Math.max(ms, 0));
    return () => clearTimeout(t);
  }, [active]);
  return active;
};

export const daysToChristmas = (date = new Date()) => {
  if (date.getMonth() !== 11) return null;
  return Math.max(0, 25 - date.getDate());
};

export const christmasCountdownText = () => {
  const days = daysToChristmas();
  if (days === null) return '';
  if (days === 0) return "It's Christmas Day! 🎉";
  if (days === 1) return 'Sirf 1 din baaki!';
  return `Sirf ${days} din baaki!`;
};

/* ───────────────── Snowfall (full-page, home only) ───────────────── */
export const Snowfall = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId;

    const makeFlake = (randomY = true) => {
      const r = 1 + Math.random() * 3.2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        r,
        speed: 0.3 + r * 0.35,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.005 + Math.random() * 0.015,
        opacity: 0.45 + Math.random() * 0.55,
        star: r > 3.4, // a few big crystal flakes
        rot: Math.random() * Math.PI,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 55 : 130;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const drawCrystal = (f) => {
      const len = f.r * 2.2;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = `rgba(255,255,255,${f.opacity})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i += 1) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.shadowColor = 'rgba(200,230,255,0.8)';
      for (const f of flakes) {
        f.drift += f.driftSpeed;
        f.y += f.speed;
        f.x += Math.sin(f.drift) * 0.6;
        f.rot += 0.01;
        if (f.y > height + 10) Object.assign(f, makeFlake(false));
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.shadowBlur = f.r * 2;
        if (f.star) {
          drawCrystal(f);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 40 }}
    />
  );
};

/* ───────────────── Hanging string lights ───────────────── */
const BULB_COLORS = ['#ef4444', '#22c55e', '#facc15', '#3b82f6', '#ec4899'];

export const ChristmasLights = ({ className = '' }) => {
  const bulbs = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div aria-hidden="true" className={`absolute inset-x-0 pointer-events-none z-20 ${className}`}>
      <svg className="absolute top-0 left-0 w-full h-6" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path
          d="M0,1 Q3.5,7 7.14,1 T14.28,1 T21.42,1 T28.56,1 T35.7,1 T42.84,1 T49.98,1 T57.12,1 T64.26,1 T71.4,1 T78.54,1 T85.68,1 T92.82,1 T100,1"
          fill="none"
          stroke="rgba(30,41,59,0.9)"
          strokeWidth="0.35"
        />
      </svg>
      <div className="relative flex justify-between px-1">
        {bulbs.map((i) => {
          const color = BULB_COLORS[i % BULB_COLORS.length];
          return (
            <span
              key={i}
              className="xmas-bulb block"
              style={{
                width: 9,
                height: 14,
                marginTop: i % 2 === 0 ? 10 : 4,
                background: color,
                color,
                animationDelay: `${(i % 5) * 0.3}s`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

/* ───────────────── Swinging ornaments (baubles) ───────────────── */
const ORNAMENTS = [
  { side: 'left', offset: '4%', len: 70, color: '#ef4444', size: 34, delay: 0 },
  { side: 'left', offset: '11%', len: 130, color: '#facc15', size: 26, delay: 0.6 },
  { side: 'left', offset: '18%', len: 50, color: '#22c55e', size: 22, delay: 1.1 },
  { side: 'right', offset: '4%', len: 100, color: '#22c55e', size: 34, delay: 0.3 },
  { side: 'right', offset: '11%', len: 55, color: '#ef4444', size: 24, delay: 0.9 },
  { side: 'right', offset: '18%', len: 140, color: '#facc15', size: 28, delay: 1.4 },
];

export const HangingOrnaments = ({ className = '' }) => (
  <div aria-hidden="true" className={`absolute inset-x-0 pointer-events-none z-[15] hidden sm:block ${className}`}>
    {ORNAMENTS.map((o, i) => (
      <div
        key={i}
        className="xmas-swing absolute top-0 flex flex-col items-center"
        style={{ [o.side]: o.offset, animationDelay: `${o.delay}s` }}
      >
        <span className="block w-px bg-gradient-to-b from-amber-200/10 to-amber-200/70" style={{ height: o.len }} />
        <span className="block w-2.5 h-2 rounded-sm bg-gradient-to-b from-amber-200 to-amber-500" />
        <span
          className="relative block rounded-full"
          style={{
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle at 32% 30%, #fff 0%, ${o.color} 28%, ${o.color} 60%, rgba(0,0,0,0.55) 100%)`,
            boxShadow: `0 0 18px ${o.color}99`,
          }}
        >
          <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white/35" />
        </span>
      </div>
    ))}
  </div>
);

/* ───────────────── Christmas tree (SVG) ───────────────── */
const TREE_LIGHTS = [
  [60, 52, '#facc15'], [48, 70, '#ef4444'], [74, 74, '#3b82f6'],
  [38, 96, '#22d3ee'], [62, 100, '#facc15'], [84, 98, '#ec4899'],
  [30, 126, '#facc15'], [52, 130, '#ef4444'], [76, 128, '#22c55e'], [94, 124, '#3b82f6'],
  [22, 156, '#ec4899'], [44, 160, '#facc15'], [68, 158, '#3b82f6'], [92, 160, '#ef4444'], [104, 152, '#facc15'],
];

export const ChristmasTree = ({ className = '', style }) => (
  <svg viewBox="0 0 120 200" aria-hidden="true" className={`pointer-events-none ${className}`} style={style}>
    <defs>
      <linearGradient id="xmasTreeG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#16a34a" />
        <stop offset="100%" stopColor="#14532d" />
      </linearGradient>
      <radialGradient id="xmasStarGlow">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* trunk */}
    <rect x="52" y="172" width="16" height="24" rx="2" fill="#78350f" />
    {/* layers */}
    <polygon points="60,30 18,92 102,92" fill="url(#xmasTreeG)" />
    <polygon points="60,58 10,130 110,130" fill="url(#xmasTreeG)" />
    <polygon points="60,92 2,176 118,176" fill="url(#xmasTreeG)" />
    {/* snow tips */}
    <path d="M18,92 Q39,84 60,90 Q81,84 102,92" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
    <path d="M10,130 Q35,121 60,128 Q85,121 110,130" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
    <path d="M2,176 Q31,166 60,173 Q89,166 118,176" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
    {/* garland */}
    <path d="M34,70 Q60,86 84,66 M22,112 Q60,132 98,108 M12,152 Q60,176 108,148" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="3 2" />
    {/* lights */}
    {TREE_LIGHTS.map(([cx, cy, c], i) => (
      <circle key={i} cx={cx} cy={cy} r="3.4" fill={c} className="xmas-twinkle" style={{ animationDelay: `${(i % 5) * 0.35}s`, filter: `drop-shadow(0 0 3px ${c})` }} />
    ))}
    {/* star */}
    <circle cx="60" cy="24" r="20" fill="url(#xmasStarGlow)" className="xmas-twinkle" />
    <polygon
      points="60,8 64.7,19.5 77,20 67.5,27.8 70.6,40 60,33 49.4,40 52.5,27.8 43,20 55.3,19.5"
      fill="#facc15"
      stroke="#fde68a"
      strokeWidth="1"
    />
  </svg>
);

/* ───────────────── Gift boxes ───────────────── */
const Gift = ({ box, ribbon, w, h }) => (
  <svg viewBox="0 0 40 40" width={w} height={h} aria-hidden="true">
    <rect x="3" y="14" width="34" height="24" rx="2" fill={box} />
    <rect x="1" y="9" width="38" height="8" rx="2" fill={box} stroke="rgba(0,0,0,0.15)" />
    <rect x="17" y="9" width="6" height="29" fill={ribbon} />
    <path d="M20,9 C12,0 6,6 14,9 Z M20,9 C28,0 34,6 26,9 Z" fill={ribbon} />
  </svg>
);

export const GiftBoxes = ({ className = '', flip = false }) => (
  <div aria-hidden="true" className={`pointer-events-none flex items-end gap-1 ${flip ? 'flex-row-reverse' : ''} ${className}`}>
    <Gift box="#dc2626" ribbon="#fde047" w={46} h={46} />
    <Gift box="#2563eb" ribbon="#f8fafc" w={34} h={34} />
    <Gift box="#16a34a" ribbon="#ef4444" w={40} h={40} />
  </div>
);

/* ───────────────── Flying Santa sleigh ───────────────── */
export const SantaSleigh = () => (
  <div
    aria-hidden="true"
    className="xmas-sleigh absolute pointer-events-none z-[5] text-4xl sm:text-5xl select-none whitespace-nowrap"
    style={{ top: '22%' }}
  >
    🦌🦌🛷🎅
  </div>
);

/* ───────────────── Cursor sparkle trail ───────────────── */
const SPARKS = ['❄', '✨', '⭐', '❅', '❆'];

export const CursorSparkles = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (window.matchMedia?.('(hover: none)').matches) return undefined;

    let last = 0;
    const onMove = (e) => {
      const now = performance.now();
      if (now - last < 45) return;
      last = now;
      const host = ref.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const s = document.createElement('span');
      s.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
      s.className = 'xmas-spark';
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.fontSize = `${10 + Math.random() * 12}px`;
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 60}px`);
      s.addEventListener('animationend', () => s.remove());
      host.appendChild(s);
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return <div ref={ref} aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-[12]" />;
};

/* ───────────────── Greeting popup (once per session) ───────────────── */
export const ChristmasPopup = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('xmas_popup_seen')) return undefined;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('xmas_popup_seen', '1');
    }, 1800);
    return () => clearTimeout(t);
  }, []);

  const goContact = () => {
    setOpen(false);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 40, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 30 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border-4 border-amber-300/70 bg-gradient-to-b from-red-700 via-red-800 to-red-950 text-center text-white shadow-2xl shadow-red-900/50"
          >
            {/* candy-cane top stripe */}
            <div
              className="h-3 w-full"
              style={{ background: 'repeating-linear-gradient(45deg,#fff 0 10px,#dc2626 10px 20px)' }}
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3 top-5 rounded-full bg-white/15 p-1.5 hover:bg-white/30 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="px-7 pb-8 pt-6">
              <div className="xmas-bounce text-6xl mb-2">🎅</div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 bg-clip-text text-transparent">
                  Merry Christmas!
                </span>
              </h2>
              <p className="mt-3 text-red-100/90 leading-relaxed">
                Team <b>DigitalTechSolution</b> ki taraf se aapko aur aapke parivaar ko Christmas ki dher saari
                shubhkamnayein! 🎄✨
              </p>

              {christmasCountdownText() && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm font-semibold">
                  🎁 {christmasCountdownText()}
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={goContact}
                  className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 font-semibold shadow-lg shadow-green-900/40 hover:scale-105 transition-transform"
                >
                  Let&apos;s Talk 🎄
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-white/30 bg-white/5 px-6 py-3 font-semibold hover:bg-white/15 transition-colors"
                >
                  Explore Website
                </button>
              </div>
            </div>

            {/* decorative corner trees */}
            <ChristmasTree className="absolute -bottom-2 -left-3 w-16 opacity-80" />
            <ChristmasTree className="absolute -bottom-2 -right-3 w-16 opacity-80" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
