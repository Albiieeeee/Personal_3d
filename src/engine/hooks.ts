import { useEffect, useRef } from 'react';
import { director, type DirectorState, type SceneId, type SceneMetrics } from './director';

export function useSceneSubscription(
  id: SceneId,
  onFrame: (metrics: SceneMetrics, state: DirectorState) => void
) {
  const cbRef = useRef(onFrame);
  cbRef.current = onFrame;

  useEffect(() => {
    return director.subscribe((state) => {
      const m = state.scenes.find((s) => s.id === id);
      if (m) {
        cbRef.current(m, state);
      }
    });
  }, [id]);
}

export function useDirectorSubscription(onFrame: (state: DirectorState) => void) {
  const cbRef = useRef(onFrame);
  cbRef.current = onFrame;

  useEffect(() => {
    return director.subscribe((state) => {
      cbRef.current(state);
    });
  }, []);
}

export function useRegisterSection(id: SceneId) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    director.registerSection(id, el);
    return () => {
      director.registerSection(id, null);
    };
  }, [id]);

  return ref;
}
