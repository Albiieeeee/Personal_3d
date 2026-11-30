import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { PROFILE, SCENES_CONFIG } from '../data';
import { director, type SceneId } from '../engine/director';
import { frameManager } from '../engine/frames';

interface MagneticButtonProps {
  children: ReactNode;
  variant?: 'red' | 'outline';
  href?: string;
  download?: boolean | string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  cursorLabel?: string;
  className?: string;
}

export function MagneticButton({
  children,
  variant = 'red',
  href,
  download,
  target,
  rel,
  onClick,
  cursorLabel = 'Go',
  className = '',
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    xTo.current = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.35)' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.35)' });
  }, []);

  const handleMove = (e: React.MouseEvent) => {
    const el = btnRef.current;
    if (!el || !xTo.current || !yTo.current) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    xTo.current(dx * 0.35);
    yTo.current(dy * 0.35);
  };

  const handleLeave = () => {
    xTo.current?.(0);
    yTo.current?.(0);
  };

  const inner = (
    <>
      <span className="mag-fill" aria-hidden="true" />
      <span className="mag-roll">
        <span className="mag-text">{children}</span>
        <span className="mag-text" aria-hidden="true">
          {children}
        </span>
      </span>
    </>
  );

  const cls = `mag-btn mag-btn--${variant} ${className}`;

  if (href) {
    return (
      <a
        ref={btnRef}
        href={href}
        download={download}
        target={target}
        rel={rel}
        onClick={onClick}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        data-cursor={cursorLabel}
        className={cls}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor={cursorLabel}
      className={cls}
    >
      {inner}
    </button>
  );
}

export function Preloader({ onReady }: { onReady: () => void }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const topHalfRef = useRef<HTMLDivElement | null>(null);
  const botHalfRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLDivElement | null>(null);
  const topLineRef = useRef<HTMLDivElement | null>(null);
  const botLineRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const tweenState = { val: 0 };
    let loadDone = false;
    const unsub = frameManager.subscribe((p) => {
      if (loadDone) return;
      gsap.to(tweenState, {
        val: p * 100,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = String(Math.round(tweenState.val)).padStart(3, '0');
          }
        },
      });
    });

    frameManager
      .load()
      .then((manifest) => {
        loadDone = true;
        unsub();
        director.applyManifest(manifest);
        gsap.to(tweenState, {
          val: 100,
          duration: 0.3,
          ease: 'power2.out',
          overwrite: true,
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(Math.round(tweenState.val)).padStart(3, '0');
            }
          },
          onComplete: () => {
            const tl = gsap.timeline({
              onComplete: () => {
                if (rootRef.current) {
                  rootRef.current.style.display = 'none';
                }
                onReady();
              },
            });

            tl.to([topLineRef.current, botLineRef.current], {
              yPercent: -120,
              opacity: 0,
              duration: 0.45,
              ease: 'power3.in',
              stagger: 0.06,
            })
              .to(
                centerRef.current,
                {
                  opacity: 0,
                  scale: 0.96,
                  duration: 0.35,
                  ease: 'power2.in',
                },
                '-=0.25'
              )
              .to(
                topHalfRef.current,
                {
                  yPercent: -100,
                  duration: 1.2,
                  ease: 'expo.inOut',
                },
                'split'
              )
              .to(
                botHalfRef.current,
                {
                  yPercent: 100,
                  duration: 1.2,
                  ease: 'expo.inOut',
                },
                'split'
              )
              .call(
                () => {
                  director.unlockScroll();
                  window.dispatchEvent(new CustomEvent('portfolio:intro'));
                },
                [],
                'split+=0.45'
              );
          },
        });
      })
      .catch(() => {
        // Ensure site remains usable even if frames fail
        if (rootRef.current) rootRef.current.style.display = 'none';
        director.unlockScroll();
        window.dispatchEvent(new CustomEvent('portfolio:intro'));
        onReady();
      });

    return () => {
      unsub();
    };
  }, [onReady]);

  return (
    <div ref={rootRef} className="preloader" aria-label="Loading portfolio">
      <div ref={topHalfRef} className="preloader-half preloader-half--top" />
      <div ref={botHalfRef} className="preloader-half preloader-half--bot" />
      <div ref={centerRef} className="preloader-center">
        <div className="preloader-line-mask">
          <div ref={topLineRef} className="preloader-mono">
            {PROFILE.fullName.toUpperCase()} — PORTFOLIO
          </div>
        </div>
        <div ref={counterRef} className="preloader-counter">
          000
        </div>
        <div className="preloader-line-mask">
          <div ref={botLineRef} className="preloader-mono">
            CYBERSECURITY &amp; FULL-STACK SYSTEMS
          </div>
        </div>
      </div>
    </div>
  );
}

export function Chrome() {
  const hudRef = useRef<HTMLElement | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLSpanElement | null>(null);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const ringLabelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const unsub = director.subscribe((state) => {
      const hud = hudRef.current;
      if (hud) {
        const isContactWhite =
          state.activeId === 'contact' &&
          (!state.transition.active || state.transition.t > 0.6);
        hud.classList.toggle('hud--light', isContactWhite);
      }

      pillRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        btn.classList.toggle('is-active', idx === state.activeIndex);
      });

      if (pctRef.current) {
        const pct = Math.round(state.scrollProgress * 100);
        pctRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
      }

      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${state.scrollProgress.toFixed(4)})`;
      }
    });

    return unsub;
  }, []);

  // Custom desktop cursor (lerp 0.16)
  useEffect(() => {
    const isDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isDesktop) return;

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let activeLabel = '';
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        dotRef.current.style.opacity = '1';
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = '1';
      }

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = target?.dataset.cursor ?? '';
      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (ringRef.current && ringLabelRef.current) {
          ringRef.current.classList.toggle('is-expanded', Boolean(nextLabel));
          ringLabelRef.current.textContent = nextLabel;
        }
      }
    };

    const onLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleNavClick = (id: SceneId) => {
    director.scrollToScene(id);
  };

  return (
    <>
      <header ref={hudRef} className="hud">
        <button
          type="button"
          className="hud-logo"
          onClick={() => director.scrollToTop()}
          data-cursor="Go"
          aria-label="Scroll to top"
        >
          <span>{PROFILE.firstName}</span>
          <span className="hud-logo-reg">®</span>
        </button>

        <nav className="hud-nav" aria-label="Section navigation">
          {SCENES_CONFIG.map((s, idx) => (
            <button
              key={s.id}
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              type="button"
              className={`hud-pill ${idx === 0 ? 'is-active' : ''}`}
              onClick={() => handleNavClick(s.id)}
              data-cursor="Go"
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="hud-progress" aria-hidden="true">
          <span ref={pctRef} className="hud-pct">
            00%
          </span>
          <span className="hud-rail">
            <span ref={railFillRef} className="hud-rail-fill" />
          </span>
        </div>
      </header>

      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={ringLabelRef} className="cursor-ring-label" />
      </div>
    </>
  );
}
