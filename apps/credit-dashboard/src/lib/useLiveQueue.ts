import { useEffect, useRef, useState, useDeferredValue } from 'react';
import type { ApplicationQueueItem } from '@meridian/shared-types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const MAX_UPDATES_PER_SECOND = 4;
const INTERVAL_MS = 1000 / MAX_UPDATES_PER_SECOND;
const MAX_QUEUE_SIZE = 50;

export function useLiveQueue(): ApplicationQueueItem[] {
  const [queue, setQueue] = useState<ApplicationQueueItem[]>([]);
  const deferredQueue = useDeferredValue(queue);
  
  // Refs for tracking mutable state without triggering re-renders
  const messageBufferRef = useRef<ApplicationQueueItem[]>([]);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const backoffDelayRef = useRef(1000); // Start with 1s reconnect backoff

  useEffect(() => {
    let es: EventSource | null = null;

    function connect() {
      es = new EventSource(`${API_BASE}/api/applications/stream`);

      es.onopen = () => {
        backoffDelayRef.current = 1000; // Reset backoff delay on success
      };

      es.onmessage = (event: MessageEvent) => {
        try {
          const item: ApplicationQueueItem = JSON.parse(event.data);
          // Push items to buffer instead of dropping them
          messageBufferRef.current.push(item);
        } catch (err) {
          console.error('Failed to parse SSE event data:', err);
        }
      };

      es.onerror = () => {
        if (es) {
          es.close();
          es = null;
        }
        // Handle explicit reconnection with exponential backoff
        if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          backoffDelayRef.current = Math.min(backoffDelayRef.current * 2, 30000); // Cap at 30s
          connect();
        }, backoffDelayRef.current);
      };
    }

    connect();

    // Batch processor: flushes items from the buffer at the exact throttle limit
    const processorInterval = setInterval(() => {
      if (messageBufferRef.current.length === 0) return;

      const newItems = [...messageBufferRef.current];
      messageBufferRef.current = []; // Clear buffer

      setQueue((prev) => {
        // Reverse newItems if you want incoming bursts to maintain chronological ordering
        const combined = [...newItems.reverse(), ...prev];
        return combined.slice(0, MAX_QUEUE_SIZE);
      });
    }, INTERVAL_MS);

    // Cleanup resources on unmount
    return () => {
      clearInterval(processorInterval);
      if (es) es.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, []);

  return deferredQueue;
}
