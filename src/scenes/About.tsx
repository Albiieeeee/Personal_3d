import { useMemo, useRef } from 'react';
import { ABOUT_DATA } from '../data';
import { clamp, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';
import { Odometer, type OdometerHandle } from '../components/Odometer';
import { TiltCard } from '../components/TiltCard';

export function AboutBack() {
  const shadeRef = useRef<HTMLDivElement | null>(null);

  useSceneSubscription('about', (m) => {
    const el = shadeRef.current;
    if (!el) return;
    const enterE = easeOutCubic(m.enter);
    const opacity = enterE * Math.max(0, 1 - m.exit * 2.4);
    const tx = (1 - enterE) * -60;
    el.style.opacity = String(opacity);
    el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
    el.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
  });

  return <div ref={shadeRef} className="about-back-shade" aria-hidden="true" />;
}

export function About() {
  const secRef = useRegisterSection('about');
  const colRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const odoRefs = useRef<(OdometerHandle | null)[]>([]);
  const cardsWrapRef = useRef<HTMLDivElement | null>(null);

  const words = useMemo(() => {
    const out: { word: string; highlight?: boolean }[] = [];
    ABOUT_DATA.manifesto.forEach((seg) => {
      const parts = seg.text.trim().split(/\s+/).filter(Boolean);
      parts.forEach((w) => out.push({ word: w, highlight: seg.highlight }));
    });
    return out;
  }, []);

  useSceneSubscription('about', (m) => {
    const col = colRef.current;
    if (!col) return;

    const enterE = easeOutCubic(m.enter);
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const visOpacity = Math.min(1, enterE * 1.4) * fadeOut;
    const enterY = (1 - enterE) * 36;
    const exitY = -m.exit * 44;

    col.style.opacity = String(visOpacity);
    col.style.transform = `translate3d(0, ${(enterY + exitY).toFixed(2)}px, 0)`;
    col.style.pointerEvents = visOpacity < 0.1 ? 'none' : 'auto';

    // Word-by-word reveal with scroll
    const total = Math.max(1, words.length);
    wordRefs.current.forEach((el, idx) => {
      if (!el) return;
      const start = (idx / total) * 0.68;
      const span = 0.22;
      const wP = clamp((m.p - start) / span, 0, 1);
      const e = easeOutCubic(wP);
      const op = 0.1 + 0.9 * e;
      const ty = (1 - e) * 0.25;
      const blur = (1 - e) * 4;
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${ty.toFixed(3)}em, 0)`;
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    });

    // Odometer roll driven by scroll (settles at 100% by p=0.52 so numbers read clearly)
    const odoP = clamp((m.p - 0.04) / 0.48, 0, 1);
    odoRefs.current.forEach((handle, i) => {
      if (!handle) return;
      const staggered = clamp((odoP - i * 0.06) / (1 - i * 0.06), 0, 1);
      handle.setProgress(staggered);
    });

    if (cardsWrapRef.current) {
      const cardE = easeOutCubic(clamp((m.enter - 0.15) / 0.85, 0, 1));
      cardsWrapRef.current.style.transform = `translate3d(0, ${((1 - cardE) * 28).toFixed(1)}px, 0)`;
    }
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-about"
      aria-label="About"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="about-col">
          <div className="about-top">
            <div className="section-label">
              <span className="section-label-num">({ABOUT_DATA.sectionNumber})</span>
              <span> — {ABOUT_DATA.sectionName}</span>
            </div>

            <p className="about-manifesto">
              {words.map((item, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className={`about-word ${item.highlight ? 'is-red' : ''}`}
                >
                  {item.word}{' '}
                </span>
              ))}
            </p>
          </div>

          <div ref={cardsWrapRef} className="about-stats">
            {ABOUT_DATA.stats.map((st, idx) => (
              <TiltCard key={st.label} className="about-stat-card">
                <div className="about-stat-value">
                  {st.prefix ? <span className="about-stat-prefix">{st.prefix}</span> : null}
                  <Odometer
                    ref={(h) => {
                      odoRefs.current[idx] = h;
                    }}
                    target={st.value}
                  />
                  {st.suffix ? <span className="about-stat-suffix">{st.suffix}</span> : null}
                </div>
                <div className="about-stat-label">{st.label}</div>
                <div className="about-stat-sub">{st.sub}</div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
