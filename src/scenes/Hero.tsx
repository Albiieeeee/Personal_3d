import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PROFILE } from '../data';
import { director } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';
import { MagneticButton } from '../components/Chrome';

export function HeroBack() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const introDoneRef = useRef(false);

  useEffect(() => {
    const letters = letterRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    gsap.set(letters, { yPercent: 115, rotateX: -80, transformOrigin: '50% 100%' });

    const runIntro = () => {
      if (introDoneRef.current) return;
      introDoneRef.current = true;
      gsap.to(letters, {
        yPercent: 0,
        rotateX: 0,
        duration: 1.6,
        stagger: 0.07,
        ease: 'expo.out',
      });
    };

    window.addEventListener('portfolio:intro', runIntro);
    return () => window.removeEventListener('portfolio:intro', runIntro);
  }, []);

  useSceneSubscription('hero', (m) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const opacity = Math.max(0, 1 - m.exit * 2.4);
    wrap.style.opacity = String(opacity);
    wrap.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';

    if (introDoneRef.current) {
      letterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dir = idx % 2 === 0 ? -1 : 1;
        const offset = dir * m.p * 26;
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    }
  });

  const letters = PROFILE.firstName.split('');

  return (
    <div ref={wrapRef} className="hero-back" aria-hidden="true">
      <div className="hero-giant-name">
        {letters.map((ch, idx) => (
          <span key={idx} className="hero-giant-mask">
            <span
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="hero-giant-letter"
            >
              {ch}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  const secRef = useRegisterSection('hero');
  const contentRef = useRef<HTMLDivElement | null>(null);
  const line1Ref = useRef<HTMLSpanElement | null>(null);
  const line2Ref = useRef<HTMLSpanElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const hiRef = useRef<HTMLParagraphElement | null>(null);
  const ctasRef = useRef<HTMLDivElement | null>(null);
  const highlightRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const lines = [line1Ref.current, line2Ref.current].filter(Boolean);
    gsap.set(lines, { yPercent: 112 });
    gsap.set([hiRef.current, subRef.current, ctasRef.current], { opacity: 0, y: 24 });

    const runIntro = () => {
      gsap.to(lines, {
        yPercent: 0,
        duration: 1.45,
        stagger: 0.1,
        ease: 'expo.out',
      });
      gsap.to([hiRef.current, subRef.current, ctasRef.current], {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.08,
        delay: 0.18,
        ease: 'expo.out',
      });
    };

    window.addEventListener('portfolio:intro', runIntro);
    return () => window.removeEventListener('portfolio:intro', runIntro);
  }, []);

  useSceneSubscription('hero', (m) => {
    const el = contentRef.current;
    if (!el) return;
    const opacity = Math.max(0, 1 - m.exit * 2.4);
    const ty = -m.exit * 48;
    el.style.opacity = String(opacity);
    el.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
    el.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto';

    if (highlightRef.current) {
      const pct = Math.min(1, m.p * 1.15) * 100;
      highlightRef.current.style.width = `${pct.toFixed(2)}%`;
    }
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-hero"
      aria-label="Hero"
    >
      <div className="scene-sticky">
        <div ref={contentRef} className="hero-front">
          <p ref={hiRef} className="hero-greeting">
            Hi, I&apos;m <span className="hero-greeting-name">{PROFILE.fullName}</span> —
          </p>

          <h1 className="hero-title">
            <span className="hero-title-mask">
              <span ref={line1Ref} className="hero-title-line">
                {PROFILE.roleLine1}
              </span>
            </span>
            <span className="hero-title-mask">
              <span ref={line2Ref} className="hero-title-line is-red">
                {PROFILE.roleLine2}
              </span>
            </span>
          </h1>

          <p ref={subRef} className="hero-tagline">
            <span>{PROFILE.tagline}</span>
            <span ref={highlightRef} className="hero-highlighter" aria-hidden="true" />
          </p>

          <div ref={ctasRef} className="hero-ctas">
            <MagneticButton
              variant="red"
              cursorLabel="Go"
              onClick={() => director.scrollToScene('work')}
            >
              See my work ↘
            </MagneticButton>
            <MagneticButton
              variant="outline"
              href={PROFILE.resumeUrl}
              download="Albin_B_Thomas_Resume.pdf"
              cursorLabel="PDF"
            >
              Download résumé
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
