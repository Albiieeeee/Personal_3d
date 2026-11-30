import { useRef } from 'react';
import { JOURNEY_DATA } from '../data';
import { clamp, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';
import { Odometer, type OdometerHandle } from '../components/Odometer';

export function JourneyBack() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const odoRef = useRef<OdometerHandle | null>(null);

  useSceneSubscription('journey', (m) => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const enterE = easeOutCubic(m.enter);
    const opacity = enterE * Math.max(0, 1 - m.exit * 2.4);
    const ty = (1 - enterE) * 40;
    wrap.style.opacity = String(opacity);
    wrap.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
    wrap.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';

    odoRef.current?.setProgress(m.p);
  });

  return (
    <div ref={wrapRef} className="journey-back" aria-hidden="true">
      <div className="journey-giant-year">
        <Odometer
          ref={odoRef}
          start={String(JOURNEY_DATA.startYear)}
          target={String(JOURNEY_DATA.endYear)}
        />
      </div>
    </div>
  );
}

export function Journey() {
  const secRef = useRegisterSection('journey');
  const colRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<SVGLineElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const items = JOURNEY_DATA.items;

  useSceneSubscription('journey', (m) => {
    const col = colRef.current;
    if (!col) return;

    const enterE = easeOutCubic(m.enter);
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const opacity = enterE * fadeOut;

    col.style.opacity = String(opacity);
    col.style.transform = `translate3d(0, ${((1 - enterE) * 32 - m.exit * 40).toFixed(2)}px, 0)`;
    col.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';

    // Red SVG line draws from bottom up (y1=100% -> y2=0%)
    if (lineRef.current) {
      const drawP = clamp(m.p * 1.15, 0, 1);
      lineRef.current.style.strokeDashoffset = String(1 - drawP);
    }

    // Items reveal from bottom (index 2 -> 1 -> 0) with rotateY(-55deg -> 0)
    const count = items.length;
    items.forEach((_, idx) => {
      const el = itemRefs.current[idx];
      const node = nodeRefs.current[idx];
      // Bottom item (idx=2) appears earliest, top item (idx=0) appears latest
      const orderFromBottom = count - 1 - idx;
      const threshold = orderFromBottom * 0.25;
      const itemP = clamp((m.p + m.enter * 0.25 - threshold) / 0.35, 0, 1);
      const e = easeOutCubic(itemP);

      if (el) {
        const rotY = (1 - e) * -55;
        const ty = (1 - e) * 24;
        el.style.opacity = e.toFixed(3);
        el.style.transform = `perspective(900px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg)`;
      }
      if (node) {
        const activeThreshold = (orderFromBottom + 0.5) / count;
        node.classList.toggle('is-filled', m.p >= activeThreshold * 0.8);
      }
    });
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-journey"
      aria-label="Journey"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="journey-col">
          <div className="section-label">
            <span className="section-label-num">({JOURNEY_DATA.sectionNumber})</span>
            <span> — {JOURNEY_DATA.sectionName}</span>
          </div>

          <h2 className="journey-title">
            <span>{JOURNEY_DATA.titleLine1}</span>
            <span className="is-red">{JOURNEY_DATA.titleLine2}</span>
          </h2>

          <div className="journey-timeline">
            <div className="journey-track" aria-hidden="true">
              <svg className="journey-svg" viewBox="0 0 2 100" preserveAspectRatio="none">
                <line x1="1" y1="100" x2="1" y2="0" className="journey-line-bg" />
                <line
                  ref={lineRef}
                  x1="1"
                  y1="100"
                  x2="1"
                  y2="0"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  className="journey-line-red"
                />
              </svg>
            </div>

            <div className="journey-items">
              {items.map((item, idx) => (
                <div
                  key={item.title}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className="journey-item"
                >
                  <span
                    ref={(el) => {
                      nodeRefs.current[idx] = el;
                    }}
                    className="journey-node"
                    aria-hidden="true"
                  />
                  <div className="journey-item-year">{item.year}</div>
                  <h3 className="journey-item-title">{item.title}</h3>
                  <div className="journey-item-org">{item.org}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
