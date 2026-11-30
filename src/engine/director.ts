import gsap from 'gsap';
import Lenis from 'lenis';
import { SCENES_CONFIG, type SceneDef } from '../data';
import type { FrameManifest } from './frames';

export type SceneId = SceneDef['id'];

export interface ResolvedScene {
  id: SceneId;
  label: string;
  shotIndex: number;
  from: number;
  to: number;
  x: number;
  k: number;
  heightVh: number;
}

export interface SceneMetrics {
  id: SceneId;
  top: number;
  h: number;
  enter: number;
  p: number;
  exit: number;
  vis: number;
}

export interface BladeTransition {
  active: boolean;
  t: number;
  fromSceneIndex: number;
  toSceneIndex: number;
  enteringContact: boolean;
}

export interface DirectorState {
  y: number;
  maxScroll: number;
  scrollProgress: number;
  vw: number;
  vh: number;
  activeIndex: number;
  activeId: SceneId;
  mouseX: number;
  mouseY: number;
  smoothMouseX: number;
  smoothMouseY: number;
  scenes: SceneMetrics[];
  resolvedScenes: ResolvedScene[];
  transition: BladeTransition;
  currentFrame: number;
  currentShotIndex: number;
}

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function easeInOutSine(x: number): number {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutQuart(x: number): number {
  return 1 - Math.pow(1 - x, 4);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

type Subscriber = (state: DirectorState) => void;

class Director {
  lenis: Lenis | null = null;
  private sectionEls = new Map<SceneId, HTMLElement>();
  private layoutCache: { id: SceneId; top: number; h: number }[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private subscribers = new Set<Subscriber>();
  private resolvedScenes: ResolvedScene[] = [];
  private tickerAttached = false;
  private started = false;
  private readyToScroll = false;

  state: DirectorState = {
    y: 0,
    maxScroll: 1,
    scrollProgress: 0,
    vw: typeof window !== 'undefined' ? window.innerWidth : 1600,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    activeIndex: 0,
    activeId: 'hero',
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    scenes: SCENES_CONFIG.map((s) => ({
      id: s.id,
      top: 0,
      h: 900,
      enter: s.id === 'hero' ? 1 : 0,
      p: 0,
      exit: 0,
      vis: s.id === 'hero' ? 1 : 0,
    })),
    resolvedScenes: [],
    transition: {
      active: false,
      t: 1,
      fromSceneIndex: 0,
      toSceneIndex: 0,
      enteringContact: false,
    },
    currentFrame: 0,
    currentShotIndex: 0,
  };

  constructor() {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    this.resolvedScenes = SCENES_CONFIG.map((s) => ({
      id: s.id,
      label: s.label,
      shotIndex: s.shotIndex,
      from: 0,
      to: 1,
      x: s.x,
      k: s.k,
      heightVh: s.heightVh,
    }));
    this.state.resolvedScenes = this.resolvedScenes;
  }

  applyManifest(manifest: FrameManifest) {
    this.resolvedScenes = SCENES_CONFIG.map((cfg) => {
      const shot = manifest.shots[cfg.shotIndex] ?? manifest.shots[0];
      const len = shot.to - shot.from;
      const from = shot.from + len * cfg.shotRange[0];
      const to = shot.from + len * cfg.shotRange[1];
      return {
        id: cfg.id,
        label: cfg.label,
        shotIndex: cfg.shotIndex,
        from,
        to,
        x: cfg.x,
        k: cfg.k,
        heightVh: cfg.heightVh,
      };
    });
    this.state.resolvedScenes = this.resolvedScenes;
    this.computeAndNotify();
  }

  init() {
    if (this.started) return;
    this.started = true;

    window.scrollTo(0, 0);

    this.lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });

    // Keep Lenis stopped until preloader finishes
    this.lenis.stop();

    gsap.ticker.lagSmoothing(0);
    if (!this.tickerAttached) {
      this.tickerAttached = true;
      gsap.ticker.add(this.onTick);
    }

    window.addEventListener('mousemove', this.onMouseMove, { passive: true });
    window.addEventListener('resize', this.measureLayout, { passive: true });
    window.addEventListener('scroll', this.onNativeScroll, { passive: true });

    this.resizeObserver = new ResizeObserver(() => {
      this.measureLayout();
    });
    this.resizeObserver.observe(document.documentElement);
    this.sectionEls.forEach((el) => this.resizeObserver?.observe(el));

    this.measureLayout();
  }

  unlockScroll() {
    this.readyToScroll = true;
    this.lenis?.start();
  }

  registerSection(id: SceneId, el: HTMLElement | null) {
    if (el) {
      this.sectionEls.set(id, el);
      this.resizeObserver?.observe(el);
    } else {
      const prev = this.sectionEls.get(id);
      if (prev) this.resizeObserver?.unobserve(prev);
      this.sectionEls.delete(id);
    }
    this.measureLayout();
  }

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn(this.state);
    return () => {
      this.subscribers.delete(fn);
    };
  }

  scrollToScene(id: SceneId) {
    const entry = this.layoutCache.find((s) => s.id === id);
    if (!entry) return;
    const targetY = entry.top;
    if (this.lenis && this.readyToScroll) {
      this.lenis.scrollTo(targetY, {
        duration: 2.2,
        easing: easeOutQuart,
      });
    } else {
      window.scrollTo({ top: targetY });
    }
  }

  scrollToTop() {
    if (this.lenis && this.readyToScroll) {
      this.lenis.scrollTo(0, {
        duration: 2.2,
        easing: easeOutQuart,
      });
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  private onMouseMove = (e: MouseEvent) => {
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    this.state.mouseX = (e.clientX / vw) * 2 - 1;
    this.state.mouseY = (e.clientY / vh) * 2 - 1;
  };

  private onNativeScroll = () => {
    // Ensures immediate sync if browser/Playwright drives window.scrollTo directly
    if (!this.readyToScroll) return;
  };

  private measureLayout = () => {
    const vw = window.innerWidth || 1600;
    const vh = window.innerHeight || 900;
    this.state.vw = vw;
    this.state.vh = vh;

    const nextCache: { id: SceneId; top: number; h: number }[] = [];
    for (const cfg of SCENES_CONFIG) {
      const el = this.sectionEls.get(cfg.id);
      if (el) {
        nextCache.push({
          id: cfg.id,
          top: el.offsetTop,
          h: el.offsetHeight,
        });
      } else {
        const prevBottom = nextCache.length
          ? nextCache[nextCache.length - 1].top + nextCache[nextCache.length - 1].h
          : 0;
        nextCache.push({
          id: cfg.id,
          top: prevBottom,
          h: (cfg.heightVh / 100) * vh,
        });
      }
    }
    this.layoutCache = nextCache;
    const totalHeight = nextCache.reduce((acc, s) => Math.max(acc, s.top + s.h), vh);
    this.state.maxScroll = Math.max(1, totalHeight - vh);
  };

  private onTick = (timeSec: number) => {
    if (this.lenis && this.readyToScroll) {
      this.lenis.raf(timeSec * 1000);
    }
    // Smooth mouse parallax lerp 0.06
    this.state.smoothMouseX += (this.state.mouseX - this.state.smoothMouseX) * 0.06;
    this.state.smoothMouseY += (this.state.mouseY - this.state.smoothMouseY) * 0.06;

    this.computeAndNotify();
  };

  private computeAndNotify() {
    const y = this.readyToScroll && this.lenis ? this.lenis.scroll : window.scrollY;
    const vh = this.state.vh || window.innerHeight || 900;
    const vw = this.state.vw || window.innerWidth || 1600;
    this.state.y = y;
    this.state.vw = vw;
    this.state.vh = vh;
    this.state.scrollProgress = clamp(y / Math.max(1, this.state.maxScroll), 0, 1);

    const lead = 0.78 * vh;
    const span = 0.62 * vh;

    let activeIndex = 0;
    const scenesMetrics: SceneMetrics[] = [];

    for (let i = 0; i < this.layoutCache.length; i++) {
      const { id, top, h } = this.layoutCache[i];
      const enter = i === 0 ? 1 : clamp((y - (top - vh)) / vh, 0, 1);
      const p = clamp((y - top) / Math.max(1, h - vh), 0, 1);
      const exit = clamp((y - (top + h - vh)) / vh, 0, 1);
      const vis = i === 0 ? clamp(1 - exit * 2.2, 0, 1) : clamp(Math.min(enter * 1.6, 1 - exit * 2.2), 0, 1);

      scenesMetrics.push({ id, top, h, enter, p, exit, vis });

      if (y >= top - lead) {
        activeIndex = i;
      }
    }

    this.state.scenes = scenesMetrics;
    this.state.activeIndex = activeIndex;
    this.state.activeId = scenesMetrics[activeIndex]?.id ?? 'hero';

    const activeLayout = this.layoutCache[activeIndex];
    const activeResolved = this.resolvedScenes[activeIndex];
    const activeMetrics = scenesMetrics[activeIndex];

    if (activeIndex > 0 && activeLayout && activeResolved) {
      const rawT = clamp((y - (activeLayout.top - lead)) / span, 0, 1);
      const t = easeInOutSine(rawT);
      const isTransitioning = rawT > 0 && rawT < 1;
      this.state.transition = {
        active: isTransitioning,
        t,
        fromSceneIndex: activeIndex - 1,
        toSceneIndex: activeIndex,
        enteringContact: activeResolved.id === 'contact',
      };
      this.state.currentFrame =
        activeResolved.from + (activeResolved.to - activeResolved.from) * (activeMetrics?.p ?? 0);
      this.state.currentShotIndex = activeResolved.shotIndex;
    } else if (activeResolved) {
      this.state.transition = {
        active: false,
        t: 1,
        fromSceneIndex: 0,
        toSceneIndex: 0,
        enteringContact: false,
      };
      this.state.currentFrame =
        activeResolved.from + (activeResolved.to - activeResolved.from) * (activeMetrics?.p ?? 0);
      this.state.currentShotIndex = activeResolved.shotIndex;
    }

    this.subscribers.forEach((fn) => fn(this.state));
  }

  destroy() {
    if (this.tickerAttached) {
      gsap.ticker.remove(this.onTick);
      this.tickerAttached = false;
    }
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('resize', this.measureLayout);
    window.removeEventListener('scroll', this.onNativeScroll);
    this.resizeObserver?.disconnect();
    this.lenis?.destroy();
    this.lenis = null;
    this.started = false;
  }
}

export const director = new Director();
