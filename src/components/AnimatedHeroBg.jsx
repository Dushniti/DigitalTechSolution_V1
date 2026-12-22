import { useEffect, useRef } from 'react';

/*
  TECH CIRCUIT BOARD ANIMATION
  ─────────────────────────────
  • Animated PCB circuit traces that light up & carry electricity pulses
  • Floating tech-stack word bubbles (React, AI, Cloud…)
  • Glowing solder joints at intersections
  • Orbiting electron rings on hover
  • Click → spark burst
*/

const TECH_WORDS = [
  'React', 'Node.js', 'Python', 'MongoDB', 'AWS',
  'Docker', 'GraphQL', 'TypeScript', 'Next.js', 'Redis',
  'Machine Learning', 'Cloud', 'Kubernetes', 'AI', 'REST API',
  'PostgreSQL', 'DevOps', 'CI/CD', 'Microservices', 'Firebase',
];

const AnimatedHeroBg = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, animId;
    const sparks = [];
    const clicks = [];

    /* ───────────────────────────────────────
       CIRCUIT BOARD TRACES
    ─────────────────────────────────────── */
    let nodes = [];   // junction points
    let edges = [];   // trace segments
    let pulses = [];  // moving electricity pulses

    const buildCircuit = () => {
      nodes = []; edges = []; pulses = [];

      const COLS = Math.ceil(W / 90) + 1;
      const ROWS = Math.ceil(H / 90) + 1;

      // grid snap
      const snap = (v, step) => Math.round(v / step) * step;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (Math.random() > 0.55) continue; // sparse
          nodes.push({
            x: snap(c * 90 + Math.random() * 20, 1),
            y: snap(r * 90 + Math.random() * 20, 1),
            r: 2.5 + Math.random() * 2,
            glow: 0,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // connect nearby nodes with L-shaped traces
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        // find 2-4 nearest
        const dists = nodes
          .map((n, j) => ({ j, d: Math.hypot(n.x - a.x, n.y - a.y) }))
          .filter(({ j, d }) => j !== i && d < 200)
          .sort((x, y) => x.d - y.d)
          .slice(0, 3);

        for (const { j } of dists) {
          const b = nodes[j];
          // avoid duplicate
          if (edges.some(e =>
            (e.ai === i && e.bi === j) || (e.ai === j && e.bi === i)
          )) continue;

          // L-shape mid-point (randomly horizontal-first or vertical-first)
          const horiz = Math.random() > 0.5;
          const mid = horiz
            ? { x: b.x, y: a.y }
            : { x: a.x, y: b.y };

          edges.push({ ai: i, bi: j, mid, lit: 0, phase: Math.random() * Math.PI * 2 });
        }
      }

      // seed some initial pulses
      for (let k = 0; k < 12; k++) spawnPulse();
    };

    const spawnPulse = () => {
      if (edges.length === 0) return;
      const e = edges[Math.floor(Math.random() * edges.length)];
      const fwd = Math.random() > 0.5;
      pulses.push({
        edge: e,
        t: fwd ? 0 : 1,
        dir: fwd ? 1 : -1,
        speed: 0.004 + Math.random() * 0.006,
        col: [[99, 179, 237], [56, 189, 248], [129, 140, 248], [52, 211, 153]][Math.floor(Math.random() * 4)],
      });
    };

    const drawCircuit = (ts) => {
      // draw traces
      for (const e of edges) {
        const a = nodes[e.ai], b = nodes[e.bi];
        if (!a || !b) continue;

        const baseAlpha = 0.06 + 0.04 * Math.sin(ts * 0.0007 + e.phase);
        ctx.strokeStyle = `rgba(56,189,248,${baseAlpha + e.lit * 0.35})`;
        ctx.lineWidth = 1 + e.lit * 0.8;
        ctx.lineCap = 'square';

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(e.mid.x, e.mid.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        e.lit = Math.max(0, e.lit - 0.03);
      }

      // move pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.dir * p.speed;

        const a = nodes[p.edge.ai], b = nodes[p.edge.bi];
        if (!a || !b) { pulses.splice(i, 1); continue; }

        // position along L-path  (0→mid → mid→end)
        let px, py;
        if (p.t <= 0.5) {
          const frac = p.t * 2;
          px = a.x + (p.edge.mid.x - a.x) * frac;
          py = a.y + (p.edge.mid.y - a.y) * frac;
        } else {
          const frac = (p.t - 0.5) * 2;
          px = p.edge.mid.x + (b.x - p.edge.mid.x) * frac;
          py = p.edge.mid.y + (b.y - p.edge.mid.y) * frac;
        }

        // light the edge
        p.edge.lit = 1;
        // light the destination node
        if (p.t >= 0.95) nodes[p.edge.bi].glow = 1;
        if (p.t <= 0.05) nodes[p.edge.ai].glow = 1;

        // draw pulse glow
        const pg = ctx.createRadialGradient(px, py, 0, px, py, 10);
        pg.addColorStop(0, `rgba(${p.col[0]},${p.col[1]},${p.col[2]},0.9)`);
        pg.addColorStop(1, `rgba(${p.col[0]},${p.col[1]},${p.col[2]},0)`);
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fillStyle = pg;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,0.95)`;
        ctx.fill();

        if (p.t > 1 || p.t < 0) {
          pulses.splice(i, 1);
          // re-spawn to keep count up
          spawnPulse();
        }
      }

      // draw solder joints
      for (const n of nodes) {
        n.glow = Math.max(0, n.glow - 0.02);
        const pulse = 0.5 + 0.5 * Math.sin(ts * 0.001 + n.phase);

        const gr = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 4 + n.glow * 8);
        gr.addColorStop(0, `rgba(99,179,237,${0.30 + 0.50 * n.glow + 0.15 * pulse})`);
        gr.addColorStop(1, 'rgba(99,179,237,0)');
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 4 + n.glow * 8, 0, Math.PI * 2);
        ctx.fillStyle = gr;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(147,210,255,${0.55 + 0.45 * pulse + n.glow * 0.45})`;
        ctx.fill();
      }
    };

    /* ───────────────────────────────────────
       FLOATING TECH-WORD BUBBLES
    ─────────────────────────────────────── */
    let bubbles = [];

    const PALETTE = [
      [99, 179, 237], [56, 189, 248], [129, 140, 248],
      [52, 211, 153], [251, 191, 36], [249, 115, 22],
    ];

    const initBubbles = () => {
      bubbles = TECH_WORDS.map((word, i) => {
        const col = PALETTE[i % PALETTE.length];
        return {
          word,
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          col,
          alpha: 0.25 + Math.random() * 0.35,
          size: 10 + Math.random() * 5,
          phase: Math.random() * Math.PI * 2,
          scale: 0.85 + Math.random() * 0.3,
        };
      });
    };

    const drawBubbles = (ts) => {
      for (const b of bubbles) {
        b.x += b.vx; b.y += b.vy;
        if (b.x < -80) b.x = W + 80;
        if (b.x > W + 80) b.x = -80;
        if (b.y < -40) b.y = H + 40;
        if (b.y > H + 40) b.y = -40;

        const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0006 + b.phase);
        const a = b.alpha * (0.7 + 0.3 * pulse);
        const sz = b.size * b.scale;

        ctx.save();
        ctx.translate(b.x, b.y);

        // pill background
        const tw = ctx.measureText(b.word).width + 16;
        const th = sz + 10;
        const rx = tw / 2, ry = th / 2;

        ctx.beginPath();
        ctx.roundRect(-rx, -ry, tw, th, ry);
        ctx.fillStyle = `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${a * 0.15})`;
        ctx.strokeStyle = `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${a * 0.55})`;
        ctx.lineWidth = 0.8;
        ctx.fill();
        ctx.stroke();

        // text
        ctx.font = `${sz}px 'Inter', monospace`;
        ctx.fillStyle = `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${a * 1.2})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.word, 0, 0);

        ctx.restore();
      }
    };

    /* ───────────────────────────────────────
       CLICK SPARK BURST
    ─────────────────────────────────────── */
    const drawSparks = () => {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy;
        s.life -= 0.025;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.col[0]},${s.col[1]},${s.col[2]},${s.life * 0.9})`;
        ctx.fill();
      }
    };

    /* ───────────────────────────────────────
       MAIN DRAW
    ─────────────────────────────────────── */
    const draw = (ts) => {
      ctx.fillStyle = 'rgba(2,6,23,0.22)';
      ctx.fillRect(0, 0, W, H);

      drawCircuit(ts);
      drawBubbles(ts);
      drawSparks();

      animId = requestAnimationFrame(draw);
    };

    /* events */
    const onClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const cols = [[99, 179, 237], [56, 189, 248], [129, 140, 248], [52, 211, 153], [251, 191, 36]];
      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 / 20) * i + Math.random() * 0.4;
        const speed = 1.5 + Math.random() * 4;
        sparks.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 3 + Math.random() * 4,
          life: 1,
          col: cols[Math.floor(Math.random() * cols.length)],
        });
      }
      // also light nearest circuit node
      let nearest = null, nd = 999;
      for (const n of nodes) {
        const d = Math.hypot(n.x - cx, n.y - cy);
        if (d < nd) { nd = d; nearest = n; }
      }
      if (nearest) nearest.glow = 1.5;
    };

    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };

    const onResize = () => { resize(); buildCircuit(); initBubbles(); };
    canvas.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    resize();
    buildCircuit();
    initBubbles();
    animId = requestAnimationFrame(draw);

    const pulseInterval = setInterval(spawnPulse, 800);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(pulseInterval);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-crosshair"
      style={{ zIndex: 0 }}
    />
  );
};

export default AnimatedHeroBg;
