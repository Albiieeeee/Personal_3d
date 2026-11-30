import { useRef } from 'react';
import { WORK_DATA, type ProjectItem } from '../data';
import { clamp, easeInOutSine, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';

export function WorkBack() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useSceneSubscription('work', (m) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const enterE = easeOutCubic(m.enter);
    const opacity = enterE * Math.max(0, 1 - m.exit * 2.4);
    wrap.style.opacity = String(opacity);
    wrap.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';

    if (gridRef.current) {
      const shift = (m.p * 360) % 90;
      gridRef.current.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  });

  return (
    <div ref={wrapRef} className="work-back" aria-hidden="true">
      <div className="work-grid-plane">
        <div ref={gridRef} className="work-grid-lines" />
      </div>
    </div>
  );
}

function ProjectVisual({ type }: { type: ProjectItem['visualType'] }) {
  if (type === 'shopnet') {
    return (
      <div className="proj-mock proj-mock--shopnet">
        <div className="mock-head">
          <span>INVENTORY TELEMETRY</span>
          <span>LIVE SQL</span>
        </div>
        <div className="mock-gauge-wrap">
          <div className="mock-gauge">
            <div className="mock-gauge-arc" />
            <div className="mock-gauge-val">99.4%</div>
          </div>
          <div className="mock-gauge-meta">
            <div>ORDERS SYNCED</div>
            <div className="mock-big-num">1,284</div>
          </div>
        </div>
        <div className="mock-bars">
          {[78, 92, 64, 88, 95, 72].map((h, i) => (
            <span key={i} className="mock-bar" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (type === 'farmer') {
    return (
      <div className="proj-mock proj-mock--farmer">
        <div className="mock-head">
          <span>RSS-4 LATEX HEATMAP</span>
          <span>₹194.50/KG</span>
        </div>
        <div className="mock-heatmap">
          {Array.from({ length: 24 }).map((_, i) => {
            const level = ((i * 7 + 3) % 5) + 1;
            return <span key={i} className={`mock-heat-cell lv-${level}`} />;
          })}
        </div>
        <div className="mock-foot-pills">
          <span>KOTTAYAM ↑ 4.2%</span>
          <span>PALAKKAD ↑ 3.8%</span>
        </div>
      </div>
    );
  }

  return (
    <div className="proj-mock proj-mock--finance">
      <div className="mock-head">
        <span>EQUITY SCREENER</span>
        <span>AI MATRIX</span>
      </div>
      <div className="mock-chat-list">
        <div className="mock-bubble is-q">Compare ROE vs Debt/Equity across Nifty IT peers</div>
        <div className="mock-bubble is-a">
          TCS 51.2% ROE · Zero Net Debt · Operating Margin 24.8%
        </div>
      </div>
      <div className="mock-rows">
        <div className="mock-row">
          <span>ROE</span>
          <span className="mock-row-bar" style={{ width: '86%' }} />
        </div>
        <div className="mock-row">
          <span>MARGIN</span>
          <span className="mock-row-bar" style={{ width: '72%' }} />
        </div>
      </div>
    </div>
  );
}

export function Work() {
  const secRef = useRegisterSection('work');
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);

  const projects = WORK_DATA.projects;
  const total = projects.length;

  useSceneSubscription('work', (m) => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const enterE = easeOutCubic(m.enter);
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const opacity = enterE * fadeOut;

    wrap.style.opacity = String(opacity);
    wrap.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';

    // Deck entry: comes up from below with rotateY -25deg
    if (deckRef.current) {
      const entryY = (1 - enterE) * 14;
      const entryRotY = (1 - enterE) * -25;
      const exitY = -m.exit * 6;
      deckRef.current.style.transform = `translate3d(0, ${(entryY + exitY).toFixed(2)}vh, 0) rotateY(${entryRotY.toFixed(2)}deg)`;
    }

    // Dwell mapping across 3 cards over p in [0, 1]
    // Card 0 dwell: 0..0.14, trans 0->1: 0.14..0.42
    // Card 1 dwell: 0.42..0.58, trans 1->2: 0.58..0.86
    // Card 2 dwell: 0.86..1.00
    let q = 0;
    if (m.p < 0.14) {
      q = 0;
    } else if (m.p < 0.42) {
      const frac = clamp((m.p - 0.14) / 0.28, 0, 1);
      q = 0 + easeInOutSine(frac);
    } else if (m.p < 0.58) {
      q = 1;
    } else if (m.p < 0.86) {
      const frac = clamp((m.p - 0.58) / 0.28, 0, 1);
      q = 1 + easeInOutSine(frac);
    } else {
      q = 2;
    }

    const activeCardIdx = Math.min(total - 1, Math.max(0, Math.round(q)));
    if (counterRef.current) {
      counterRef.current.textContent = `${String(activeCardIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (barRef.current) {
      const barPct = clamp(m.p, 0, 1);
      barRef.current.style.transform = `scaleX(${(0.15 + 0.85 * barPct).toFixed(4)})`;
    }

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const d = q - i;
      if (d <= 0) {
        // Active or upcoming card (d <= 0)
        const z = d * 300;
        const y = d * 3.2;
        const cardOpacity = clamp(1 + d * 0.45, 0, 1);
        card.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(0deg)`;
        card.style.opacity = cardOpacity.toFixed(3);
        card.style.zIndex = String(10 - i);
        card.style.pointerEvents = Math.abs(d) < 0.45 ? 'auto' : 'none';
      } else {
        // Leaving card (d > 0)
        const z = d * 900;
        const y = -12 * d;
        const rotX = 28 * d;
        const cardOpacity = clamp(1 - 1.8 * d, 0, 1);
        card.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg)`;
        card.style.opacity = cardOpacity.toFixed(3);
        card.style.zIndex = String(20 + i);
        card.style.pointerEvents = cardOpacity > 0.35 ? 'auto' : 'none';
      }
    });
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-work"
      aria-label="Work"
    >
      <div className="scene-sticky">
        <div ref={wrapRef} className="work-front">
          <div className="work-header">
            <div className="section-label">
              <span className="section-label-num">({WORK_DATA.sectionNumber})</span>
              <span> — {WORK_DATA.sectionName}</span>
            </div>
            <div className="work-progress-wrap">
              <span ref={counterRef} className="work-counter">
                01 / 03
              </span>
              <span className="work-bar-track">
                <span ref={barRef} className="work-bar-fill" />
              </span>
            </div>
          </div>

          <div className="work-deck-stage">
            <div ref={deckRef} className="work-deck">
              {projects.map((proj, idx) => (
                <article
                  key={proj.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="work-card"
                >
                  <div className="work-card-left">
                    <div className="work-card-meta">
                      <span className="work-card-num">{proj.index}</span>
                      <span>·</span>
                      <span>{proj.category}</span>
                    </div>

                    <h2 className="work-card-title">{proj.title}</h2>
                    <p className="work-card-desc">{proj.description}</p>

                    <div className="work-card-chips">
                      {proj.chips.map((chip) => (
                        <span key={chip} className="work-chip">
                          {chip}
                        </span>
                      ))}
                    </div>

                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="work-card-link"
                      data-cursor="Open"
                    >
                      View on GitHub ↗
                    </a>
                  </div>

                  <div className="work-card-right" aria-hidden="true">
                    <ProjectVisual type={proj.visualType} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
