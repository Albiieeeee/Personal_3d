import { useEffect, useMemo, useRef } from 'react';
import { SKILLS_DATA } from '../data';
import { clamp, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';

interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

function buildFibonacciSphere(n: number): SpherePoint[] {
  const pts: SpherePoint[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    });
  }
  return pts;
}

export function SkillsOrbitLayers({ layer }: { layer: 'back' | 'front' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const points = useMemo(() => buildFibonacciSphere(SKILLS_DATA.skills.length), []);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = () => {
      const wrap = wrapRef.current;
      if (wrap) {
        const state = (window as unknown as { __directorState?: import('../engine/director').DirectorState }).__directorState;
        const m = state?.scenes.find((s) => s.id === 'skills');
        if (state && m) {
          const enterE = easeOutCubic(m.enter);
          const fadeOut = Math.max(0, 1 - m.exit * 2.4);
          const vis = enterE * fadeOut;

          wrap.style.opacity = vis.toFixed(3);
          wrap.style.visibility = vis <= 0.005 ? 'hidden' : 'visible';

          if (vis > 0.005) {
            const elapsed = (performance.now() - start) / 1000;
            const vw = state.vw || window.innerWidth;
            const vh = state.vh || window.innerHeight;
            const isMobile = vw < 820;

            const R = isMobile ? Math.min(0.36 * vw, 0.28 * vh) : Math.min(0.27 * vw, 0.46 * vh);
            const rotY = elapsed * 0.28 + m.p * 5.0 + state.smoothMouseX * 0.35;
            const rotX = -0.28 + state.smoothMouseY * 0.18;

            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            const cx = vw * 0.5;
            const cy = isMobile ? vh * 0.58 : vh * 0.52;

            points.forEach((pt, idx) => {
              const el = chipRefs.current[idx];
              if (!el) return;

              // Rotate around Y
              const x1 = pt.x * cosY - pt.z * sinY;
              const z1 = pt.x * sinY + pt.z * cosY;
              const y1 = pt.y * 0.78;

              // Tilt around X (-0.28 rad + mouse)
              const y2 = y1 * cosX - z1 * sinX;
              const z2 = y1 * sinX + z1 * cosX;

              const isFront = z2 >= 0;
              const shouldShow = layer === 'front' ? isFront : !isFront;

              if (!shouldShow) {
                el.style.opacity = '0';
                el.style.visibility = 'hidden';
                return;
              }

              const px = cx + x1 * R;
              const py = cy + y2 * R;
              const depthScale = 0.78 + ((z2 + 1) / 2) * 0.34;
              const depthAlpha = layer === 'front' ? 0.88 + z2 * 0.12 : 0.45 + (z2 + 1) * 0.3;

              el.style.visibility = 'visible';
              el.style.opacity = clamp(depthAlpha, 0.25, 1).toFixed(3);
              el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
            });
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [layer, points]);

  return (
    <div ref={wrapRef} className={`skills-orbit skills-orbit--${layer}`} aria-hidden="true">
      {SKILLS_DATA.skills.map((skill, idx) => (
        <span
          key={skill}
          ref={(el) => {
            chipRefs.current[idx] = el;
          }}
          className={`orbit-chip orbit-chip--${layer}`}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}

export function Skills() {
  const secRef = useRegisterSection('skills');
  const headRef = useRef<HTMLDivElement | null>(null);
  const tapeRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const marqueeText = useMemo(() => SKILLS_DATA.skills.join(' ✦ ') + ' ✦ ', []);

  useSceneSubscription('skills', (m) => {
    const enterE = easeOutCubic(m.enter);
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const opacity = enterE * fadeOut;

    if (headRef.current) {
      headRef.current.style.opacity = String(opacity);
      headRef.current.style.transform = `translate3d(0, ${((1 - enterE) * 28 - m.exit * 36).toFixed(1)}px, 0)`;
    }
    if (tapeRef.current) {
      tapeRef.current.style.opacity = String(opacity);
      tapeRef.current.style.transform = `translate3d(0, ${((1 - enterE) * 30).toFixed(1)}px, 0) rotate(-2deg)`;
    }
    if (trackRef.current) {
      const shift = -m.p * 38;
      trackRef.current.style.transform = `translate3d(${shift.toFixed(2)}%, 0, 0)`;
    }
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-skills"
      aria-label="Toolkit"
    >
      <div className="scene-sticky">
        <div ref={headRef} className="skills-head">
          <div className="section-label">
            <span className="section-label-num">({SKILLS_DATA.sectionNumber})</span>
            <span> — {SKILLS_DATA.sectionName}</span>
          </div>
          <h2 className="skills-title">
            <span>{SKILLS_DATA.titleLine1}</span>
            <span className="is-red">{SKILLS_DATA.titleLine2}</span>
          </h2>
        </div>

        <div ref={tapeRef} className="skills-marquee" aria-hidden="true">
          <div ref={trackRef} className="skills-marquee-track">
            <span>{marqueeText}</span>
            <span>{marqueeText}</span>
            <span>{marqueeText}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
