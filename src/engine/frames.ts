export interface ShotMeta {
  from: number;
  to: number;
  box: [number, number, number, number];
  cx: number;
}

export interface FrameManifest {
  w: number;
  h: number;
  count: number;
  shots: ShotMeta[];
}

type ProgressListener = (progress: number, readyCount: number) => void;

class FrameManager {
  manifest: FrameManifest | null = null;
  images: (HTMLImageElement | null)[] = [];
  ready: boolean[] = [];
  readyCount = 0;
  initialTarget = 1;
  initialDone = false;
  private listeners = new Set<ProgressListener>();
  private loadingStarted = false;

  subscribe(fn: ProgressListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const progress = this.manifest
      ? Math.min(1, this.readyCount / Math.max(1, this.initialTarget))
      : 0;
    this.listeners.forEach((fn) => fn(progress, this.readyCount));
  }

  async load(): Promise<FrameManifest> {
    if (this.manifest && this.loadingStarted) {
      return this.manifest;
    }
    this.loadingStarted = true;

    const res = await fetch('./frames/manifest.json');
    if (!res.ok) {
      throw new Error(`Failed to fetch manifest: ${res.status}`);
    }
    const manifest: FrameManifest = await res.json();
    this.manifest = manifest;
    this.images = new Array(manifest.count).fill(null);
    this.ready = new Array(manifest.count).fill(false);
    this.initialTarget = Math.max(1, Math.ceil(manifest.count / 4));

    const folder = window.innerWidth < 820 ? 'sm' : 'lg';
    const order = this.buildLoadOrder(manifest);

    let resolveInitial!: () => void;
    const initialPromise = new Promise<void>((resolve) => {
      resolveInitial = resolve;
    });

    const loadOne = async (idx: number) => {
      const img = new Image();
      img.decoding = 'async';
      const padded = String(idx).padStart(3, '0');
      img.src = `./frames/${folder}/f${padded}.webp`;
      try {
        await img.decode();
        this.images[idx] = img;
        this.ready[idx] = true;
        this.readyCount += 1;
        this.emit();
        if (!this.initialDone && this.readyCount >= this.initialTarget) {
          this.initialDone = true;
          resolveInitial();
        }
      } catch {
        // Fallback: count toward initial barrier so loader never hangs on a bad frame
        if (!this.initialDone && this.readyCount >= this.initialTarget) {
          this.initialDone = true;
          resolveInitial();
        }
      }
    };

    // Start streaming with concurrency limit for smooth decoding & fast initial quarter
    const concurrency = 8;
    let cursor = 0;
    const worker = async () => {
      while (cursor < order.length) {
        const idx = order[cursor++];
        await loadOne(idx);
      }
    };

    const workers = Array.from({ length: concurrency }, () => worker());
    void Promise.all(workers).then(() => {
      if (!this.initialDone) {
        this.initialDone = true;
        resolveInitial();
      }
    });

    await initialPromise;
    return manifest;
  }

  private buildLoadOrder(manifest: FrameManifest): number[] {
    const seen = new Set<number>();
    const order: number[] = [];

    const push = (i: number) => {
      if (i >= 0 && i < manifest.count && !seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    };

    // Shot boundaries first
    for (const s of manifest.shots) {
      push(s.from);
      push(s.to);
    }

    // Stride order 8 -> 4 -> 2 -> 1
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < manifest.count; i += stride) {
        push(i);
      }
    }

    return order;
  }

  getNearestFrame(shotIndex: number, targetFrame: number): {
    img: HTMLImageElement | null;
    frameIndex: number;
  } {
    const manifest = this.manifest;
    if (!manifest) return { img: null, frameIndex: 0 };

    const shot = manifest.shots[shotIndex] ?? manifest.shots[0];
    const clamped = Math.max(shot.from, Math.min(shot.to, Math.round(targetFrame)));

    if (this.ready[clamped] && this.images[clamped]) {
      return { img: this.images[clamped], frameIndex: clamped };
    }

    const maxDelta = Math.max(clamped - shot.from, shot.to - clamped);
    for (let d = 1; d <= maxDelta; d++) {
      const lo = clamped - d;
      if (lo >= shot.from && this.ready[lo] && this.images[lo]) {
        return { img: this.images[lo], frameIndex: lo };
      }
      const hi = clamped + d;
      if (hi <= shot.to && this.ready[hi] && this.images[hi]) {
        return { img: this.images[hi], frameIndex: hi };
      }
    }

    return { img: null, frameIndex: clamped };
  }
}

export const frameManager = new FrameManager();
