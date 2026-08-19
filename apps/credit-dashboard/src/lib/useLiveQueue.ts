import { useEffect, useRef, useState, useDeferredValue } from 'react';
import type { ApplicationQueueItem } from '@meridian/shared-types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const MAX_UPDATES_PER_SECOND = 4;

export function useLiveQueue(): ApplicationQueueItem[] {
  const [queue, setQueue] = useState<ApplicationQueueItem[]>([]);
  // useDeferredValue keeps the UI responsive when updates arrive in bursts
  const deferredQueue = useDeferredValue(queue);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    const es = new EventSource(`${API_BASE}/api/applications/stream`);

    es.onmessage = (event: MessageEvent) => {
      const now = Date.now();
      // Throttle: accept at most MAX_UPDATES_PER_SECOND
      if (now - lastUpdateRef.current < 1000 / MAX_UPDATES_PER_SECOND) return;
      lastUpdateRef.current = now;

      const item: ApplicationQueueItem = JSON.parse(event.data);
      setQueue((prev) => [item, ...prev.slice(0, 49)]); // keep last 50 items
    };

    return () => es.close();
  }, []);

  return deferredQueue;
}
