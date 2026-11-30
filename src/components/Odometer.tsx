import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { clamp, smoothstep } from '../engine/director';

export interface OdometerHandle {
  setProgress: (progress: number) => void;
}

interface OdometerProps {
  /** Target string e.g. "7.85", "120", "10", "2026" */
  target: string;
  /** Optional start number when interpolating from start -> target (e.g. 2022 -> 2026) */
  start?: string;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const Odometer = forwardRef<OdometerHandle, OdometerProps>(function Odometer(
  { target, start, className = '' },
  ref
) {
  const colRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const tokens = useMemo(() => {
    const startStr = start ?? target.replace(/\d/g, '0');
    const chars = target.split('');
    const startChars = startStr.padStart(chars.length, '0').split('');
    return chars.map((ch, idx) => {
      const isDigit = /\d/.test(ch);
      return {
        isDigit,
        char: ch,
        targetDigit: isDigit ? parseInt(ch, 10) : 0,
        startDigit: isDigit && /\d/.test(startChars[idx] ?? '0') ? parseInt(startChars[idx], 10) : 0,
      };
    });
  }, [target, start]);

  const digitIndices = useMemo(() => {
    const indices: number[] = [];
    tokens.forEach((t, idx) => {
      if (t.isDigit) indices.push(idx);
    });
    return indices;
  }, [tokens]);

  useImperativeHandle(ref, () => ({
    setProgress(rawP: number) {
      const p = clamp(rawP, 0, 1);
      const lastDigitTokenIdx = digitIndices[digitIndices.length - 1];

      tokens.forEach((tok, idx) => {
        if (!tok.isDigit) return;
        const el = colRefs.current[idx];
        if (!el) return;

        let digitPos: number;
        if (idx === lastDigitTokenIdx) {
          // Lowest digit snaps with smoothstep 0.55..1
          const snap = smoothstep(0.55, 1.0, p);
          const spins = start ? 0 : 10;
          const endVal = tok.targetDigit + spins;
          const cur = tok.startDigit + (endVal - tok.startDigit) * snap;
          digitPos = cur % 10;
          if (p >= 0.999) digitPos = tok.targetDigit;
        } else {
          // Higher digits roll smoothly with scroll
          const rankFromLeft = digitIndices.indexOf(idx);
          const localP = clamp((p - rankFromLeft * 0.08) / (1 - rankFromLeft * 0.08), 0, 1);
          const eased = smoothstep(0, 1, localP);
          if (start) {
            digitPos = tok.startDigit + (tok.targetDigit - tok.startDigit) * eased;
          } else {
            const targetWrap = tok.targetDigit === 0 ? 10 : tok.targetDigit;
            digitPos = tok.startDigit + (targetWrap - tok.startDigit) * eased;
          }
        }

        // Each row in the 11-row column is 1/11 of height -> translateY(-digitPos / 11 * 100%)
        el.style.transform = `translate3d(0, ${(-digitPos / 11) * 100}%, 0)`;
      });
    },
  }));

  return (
    <span className={`odometer ${className}`} aria-label={target}>
      {tokens.map((tok, idx) =>
        tok.isDigit ? (
          <span key={idx} className="odometer-slot">
            <span
              ref={(el) => {
                colRefs.current[idx] = el;
              }}
              className="odometer-col"
            >
              {DIGITS.map((d, dIdx) => (
                <span key={dIdx} className="odometer-digit">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={idx} className="odometer-sep">
            {tok.char}
          </span>
        )
      )}
    </span>
  );
});
