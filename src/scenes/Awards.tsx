import { useRef } from 'react';
import { AWARDS_DATA } from '../data';
import { clamp, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';

export function Awards() {
  const secRef = useRegisterSection('awards');
  const colRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cylRef = useRef<HTMLDivElement | null>(null);

  const certs = AWARDS_DATA.certifications;
  const n = certs.length;

  useSceneSubscription('awards', (m, state) => {
    const col = colRef.current;
    if (!col) return;

    const enterE = easeOutCubic(m.enter);
    const fadeOut = Math.max(0, 1 - m.exit * 2.4);
    const opacity = enterE * fadeOut;

    col.style.opacity = String(opacity);
    col.style.transform = `translate3d(0, ${((1 - enterE) * 32 - m.exit * 40).toFixed(1)}px, 0)`;
    col.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';

    // Four flip-in counter cards (rotateX -100 -> 0, staggered)
    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      const delay = idx * 0.12;
      const local = clamp((m.enter - delay) / (1 - delay), 0, 1);
      const e = easeOutCubic(local);
      const rotX = (1 - e) * -100;
      el.style.transform = `perspective(800px) rotateX(${rotX.toFixed(2)}deg)`;
      el.style.opacity = e.toFixed(3);
    });

    // Certifications cylinder: translateZ(-360px) rotateX(-14deg) rotateY(-p * (360 - 360/N))
    if (cylRef.current) {
      const vw = state.vw || window.innerWidth;
      const isMobile = vw < 820;
      const cylScale = isMobile ? (vw < 500 ? 0.56 : 0.7) : 1;
      const scaleStr = isMobile ? `scale(${cylScale}) ` : '';
      const rotY = -m.p * (360 - 360 / n);
      cylRef.current.style.transform = `${scaleStr}translateZ(-360px) rotateX(-14deg) rotateY(${rotY.toFixed(2)}deg)`;
    }
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-awards"
      aria-label="Awards and Certifications"
    >
      <div className="scene-sticky">
        <div ref={colRef} className="awards-col">
          <div className="section-label">
            <span className="section-label-num">({AWARDS_DATA.sectionNumber})</span>
            <span> — {AWARDS_DATA.sectionName}</span>
          </div>

          <div className="awards-counters">
            {AWARDS_DATA.platforms.map((item, idx) => (
              <div
                key={item.platform}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`awards-counter-card ${idx % 2 === 0 ? 'is-red' : 'is-black'}`}
              >
                <div className="awards-counter-platform">{item.platform}</div>
                <div className="awards-counter-val">
                  <span>{item.value}</span>
                  <span className="awards-counter-suffix">{item.suffix}</span>
                </div>
                <div className="awards-counter-sub">{item.sub}</div>
              </div>
            ))}
          </div>

          <div className="awards-cyl-viewport">
            <div ref={cylRef} className="awards-cylinder">
              {certs.map((cert, i) => {
                const angle = (360 / n) * i;
                const isRedFront = (i + 1) % 3 === 0;
                return (
                  <div
                    key={cert.title}
                    className="cyl-card-slot"
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(360px)`,
                    }}
                  >
                    <div className={`cyl-face cyl-face--front ${isRedFront ? 'is-red' : 'is-white'}`}>
                      <div className="cyl-face-top">
                        <span className="cyl-year">{cert.year}</span>
                        <span className="cyl-seal" aria-hidden="true">
                          ✓
                        </span>
                      </div>
                      <div className="cyl-title">{cert.title}</div>
                      <div className="cyl-issuer">{cert.issuer}</div>
                    </div>
                    <div className="cyl-face cyl-face--back" aria-hidden="true">
                      <span className="cyl-back-mark">✓</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
