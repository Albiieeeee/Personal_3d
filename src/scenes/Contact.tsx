import { useRef } from 'react';
import { CONTACT_DATA, PROFILE } from '../data';
import { director, easeOutCubic } from '../engine/director';
import { useRegisterSection, useSceneSubscription } from '../engine/hooks';

export function ContactBack() {
  const bgRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);

  useSceneSubscription('contact', (m, state) => {
    const bg = bgRef.current;
    const word = wordRef.current;
    if (!bg) return;

    const isContactActive = state.activeId === 'contact';
    const isTransitioningIn = isContactActive && state.transition.active && state.transition.enteringContact;

    if (!isContactActive) {
      bg.style.visibility = 'hidden';
      bg.style.opacity = '0';
      if (word) word.style.opacity = '0';
      return;
    }

    bg.style.visibility = 'visible';
    bg.style.opacity = '1';

    if (isTransitioningIn) {
      const t = state.transition.t;
      const vh = state.vh || window.innerHeight;
      const vw = state.vw || window.innerWidth;
      const skew = 0.2 * vh;
      const e = -skew + (vw + 2 * skew) * t;
      bg.style.clipPath = `polygon(0px 0px, ${(e + skew).toFixed(1)}px 0px, ${(e - skew).toFixed(1)}px ${vh}px, 0px ${vh}px)`;
    } else {
      bg.style.clipPath = 'none';
    }

    if (word) {
      const enterE = easeOutCubic(m.enter);
      const ty = (1 - enterE) * 38;
      word.style.opacity = enterE.toFixed(3);
      word.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
    }
  });

  return (
    <div ref={bgRef} className="contact-back" aria-hidden="true">
      <div ref={wordRef} className="contact-giant">
        <span>{CONTACT_DATA.headlineLine1}</span>
        <span>{CONTACT_DATA.headlineLine2}</span>
      </div>
    </div>
  );
}

export function Contact() {
  const secRef = useRegisterSection('contact');
  const frontRef = useRef<HTMLDivElement | null>(null);

  useSceneSubscription('contact', (m, state) => {
    const front = frontRef.current;
    if (!front) return;
    const isContactActive = state.activeId === 'contact';
    const bladePassed = !state.transition.active || state.transition.t > 0.45;
    const enterE = easeOutCubic(m.enter);
    const opacity = isContactActive && bladePassed ? enterE : 0;

    front.style.opacity = opacity.toFixed(3);
    front.style.transform = `translate3d(0, ${((1 - enterE) * 26).toFixed(1)}px, 0)`;
    front.style.pointerEvents = opacity > 0.2 ? 'auto' : 'none';
  });

  return (
    <section
      ref={(el) => {
        secRef.current = el;
      }}
      className="scene-section scene-contact"
      aria-label="Contact"
    >
      <div className="scene-sticky">
        <div ref={frontRef} className="contact-front">
          <div className="contact-top-label">
            <div className="section-label section-label--light">
              <span className="section-label-num is-white">({CONTACT_DATA.sectionNumber})</span>
              <span> — {CONTACT_DATA.sectionName}</span>
            </div>
          </div>

          <div className="contact-bottom">
            <div className="contact-email-wrap">
              <a
                href={`mailto:${PROFILE.email}`}
                className="contact-email"
                data-cursor="Write"
              >
                <span className="contact-email-line">{PROFILE.emailLocal}</span>
                <span className="contact-email-line contact-email-domain">
                  {PROFILE.emailDomain}
                </span>
                <span className="contact-email-underline" aria-hidden="true" />
              </a>
            </div>

            <div className="contact-links">
              {CONTACT_DATA.links.map((lk) => (
                <a
                  key={lk.label}
                  href={lk.href}
                  target={lk.external ? '_blank' : undefined}
                  rel={lk.external ? 'noreferrer' : undefined}
                  className="contact-link-row"
                  data-cursor={lk.cursor}
                >
                  <span>{lk.label}</span>
                  <span className="contact-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>

          <footer className="contact-footer">
            <span>
              © {PROFILE.year} {PROFILE.fullName.toUpperCase()}
            </span>
            <button
              type="button"
              className="contact-top-btn"
              onClick={() => director.scrollToTop()}
              data-cursor="Go"
            >
              Back to top ↑
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
