import { useEffect, useRef } from 'react';
import { director, type DirectorState, type ResolvedScene } from '../engine/director';
import { frameManager } from '../engine/frames';

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastKeyRef = useRef<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawSingleShot = (
      scene: ResolvedScene,
      frameNum: number,
      vw: number,
      vh: number,
      smoothMouseX: number,
      smoothMouseY: number,
      shiftX: number,
      alpha: number
    ) => {
      const manifest = frameManager.manifest;
      if (!manifest) return;
      const shot = manifest.shots[scene.shotIndex];
      if (!shot) return;

      const [bx, by, bw, bh] = shot.box;
      const isMobile = vw < 820;
      const scale = isMobile
        ? Math.min((vh * 0.74) / 900, (vw * 1.05) / Math.max(1, bw))
        : (vh * scene.k) / 900;

      const xPos = isMobile ? 0.5 : scene.x;
      const parallaxX = isMobile ? 0 : smoothMouseX * 14;
      const parallaxY = isMobile ? 0 : Math.min(0, smoothMouseY * 14);

      const offY = vh - 900 * scale + parallaxY;
      const offX = xPos * vw - shot.cx * 1600 * scale + parallaxX + shiftX;

      const dx = offX + bx * scale;
      const dy = offY + by * scale;
      const dw = bw * scale;
      const dh = bh * scale;

      const clampedFrame = Math.max(shot.from, Math.min(shot.to, frameNum));
      const f0 = Math.floor(clampedFrame);
      const f1 = Math.min(shot.to, f0 + 1);
      const frac = clampedFrame - f0;

      const res0 = frameManager.getNearestFrame(scene.shotIndex, f0);
      if (res0.img) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(res0.img, dx, dy, dw, dh);
      }

      if (frac > 0.002 && f1 !== f0) {
        const res1 = frameManager.getNearestFrame(scene.shotIndex, f1);
        if (res1.img && res1.frameIndex !== res0.frameIndex) {
          ctx.globalAlpha = alpha * frac;
          ctx.drawImage(res1.img, dx, dy, dw, dh);
        }
      }
      ctx.globalAlpha = 1;
    };

    const render = (state: DirectorState) => {
      const manifest = frameManager.manifest;
      if (!manifest || frameManager.readyCount === 0) return;

      const vw = state.vw || window.innerWidth;
      const vh = state.vh || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const key = [
        vw,
        vh,
        dpr,
        frameManager.readyCount,
        state.activeIndex,
        state.transition.active ? 1 : 0,
        state.transition.t.toFixed(4),
        state.currentFrame.toFixed(3),
        state.smoothMouseX.toFixed(3),
        state.smoothMouseY.toFixed(3),
      ].join('|');

      if (key === lastKeyRef.current) return;
      lastKeyRef.current = key;

      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const activeScene = state.resolvedScenes[state.activeIndex];
      if (!activeScene) return;

      if (state.transition.active) {
        const fromScene = state.resolvedScenes[state.transition.fromSceneIndex];
        const toScene = state.resolvedScenes[state.transition.toSceneIndex];
        const t = state.transition.t;

        const skew = 0.2 * vh;
        const e = -skew + (vw + 2 * skew) * t;

        // Outgoing shot clipped to the RIGHT of the blade
        if (fromScene) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(e + skew, 0);
          ctx.lineTo(vw, 0);
          ctx.lineTo(vw, vh);
          ctx.lineTo(e - skew, vh);
          ctx.closePath();
          ctx.clip();
          drawSingleShot(
            fromScene,
            fromScene.to,
            vw,
            vh,
            state.smoothMouseX,
            state.smoothMouseY,
            60 * t,
            1 - 0.35 * t
          );
          ctx.restore();
        }

        // Incoming shot clipped to the LEFT of the blade
        if (toScene) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(e + skew, 0);
          ctx.lineTo(e - skew, vh);
          ctx.lineTo(0, vh);
          ctx.closePath();
          ctx.clip();
          drawSingleShot(
            toScene,
            toScene.from,
            vw,
            vh,
            state.smoothMouseX,
            state.smoothMouseY,
            -60 * (1 - t),
            1
          );
          ctx.restore();
        }

        // Blade trail (90px gradient trail behind the blade) + 3px glowing blade line
        const isWhite = state.transition.enteringContact;
        const rgb = isWhite ? '255, 255, 255' : '255, 31, 31';

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(e + skew - 90, 0);
        ctx.lineTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineTo(e - skew - 90, vh);
        ctx.closePath();
        const trailGrad = ctx.createLinearGradient(e - 90, 0, e, 0);
        trailGrad.addColorStop(0, `rgba(${rgb}, 0)`);
        trailGrad.addColorStop(1, `rgba(${rgb}, 0.28)`);
        ctx.fillStyle = trailGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(e + skew, 0);
        ctx.lineTo(e - skew, vh);
        ctx.lineWidth = 3;
        ctx.strokeStyle = isWhite ? '#ffffff' : '#ff1f1f';
        ctx.shadowBlur = 24;
        ctx.shadowColor = isWhite ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 31, 31, 0.95)';
        ctx.stroke();
        ctx.restore();
      } else {
        drawSingleShot(
          activeScene,
          state.currentFrame,
          vw,
          vh,
          state.smoothMouseX,
          state.smoothMouseY,
          0,
          1
        );
      }
    };

    const unsubDirector = director.subscribe(render);
    const unsubFrames = frameManager.subscribe(() => {
      render(director.state);
    });

    return () => {
      unsubDirector();
      unsubFrames();
    };
  }, []);

  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
}
