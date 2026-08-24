import React, { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { TransactionDTO, StatementRow } from '../types/statement.types';
import { mapTransactionToRow } from '../lib/statementMapper';
import { VirtualisedList } from './VirtualisedList';

const PdfExport = lazy(() => import('./PdfExport'));

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const PAGE_SIZE = 100;

interface Props {
  accountId: string;
}

interface PaginatedResponse {
  transactions: TransactionDTO[];
  nextCursor: string | null;
}

export const StatementView: React.FC<Props> = ({ accountId }) => {
  const [rows, setRows] = useState<StatementRow[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showPdf, setShowPdf] = useState(false);

  // References for infinite scroll trigger and active network cancellation
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Core data fetching logic supporting continuous cursor pagination
  const fetchPage = async (cursor: string | null, isInitial: boolean) => {
    if (isInitial) {
      setLoading(true);
      setRows([]);
    } else {
      setLoadingMore(true);
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const url = new URL(`${API_BASE}/api/transactions/${accountId}`);
      url.searchParams.append('limit', String(PAGE_SIZE));
      if (cursor) {
        url.searchParams.append('cursor', cursor);
      }

      const res = await fetch(url.toString(), { signal: controller.signal });
      if (!res.ok) throw new Error('Failed to fetch transactions');
      
      const data = await res.json();
      
      // Normalize response shape: check if it's an array or a paginated object wrapper
      const transactionsArray = Array.isArray(data) ? data : (data?.transactions ?? []);
      const nextCursorValue = Array.isArray(data) ? null : (data?.nextCursor ?? null);

      const mappedRows = transactionsArray.map(mapTransactionToRow);

      if (controller === abortControllerRef.current) {
        setRows((prev) => (isInitial ? mappedRows : [...prev, ...mappedRows]));
        setNextCursor(nextCursorValue);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      console.error('Error fetching statement page:', err);
    } finally {
      if (controller === abortControllerRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  // Reset state and run initial fetch when changing accounts
  useEffect(() => {
    setNextCursor(null);
    fetchPage(null, true);

    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [accountId]);

  // Set up intersection observer for infinite scroll behavior
  useEffect(() => {
    if (loading || !nextCursor || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(nextCursor, false);
        }
      },
      { rootMargin: '200px' } // Pre-fetch before user reaches the absolute bottom
    );

    const currentTrigger = loadMoreRef.current;
    if (currentTrigger) {
      observer.observe(currentTrigger);
    }

    return () => {
      if (currentTrigger) observer.unobserve(currentTrigger);
    };
  }, [loading, nextCursor, loadingMore]);

  if (loading) return <p aria-busy="true">Loading initial statement window...</p>;

  return (
    <div>
      <h2>Monthly Statement ({rows.length} loaded transactions)</h2>
      <button onClick={() => setShowPdf(true)} disabled={rows.length === 0}>
        Download PDF
      </button>

      <div style={{ position: 'relative' }}>
        <VirtualisedList
          items={rows}
          rowHeight={50}
          height={500}
          renderRow={(row) => (
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '0 8px', height: '100%' }}>
              <span style={{ width: 120 }}>{row?.createdAt}</span>
              <span style={{ flex: 1 }}>{row.description}</span>
              <span style={{ width: 100, textAlign: 'right' }}>{row.amount}</span>
            </div>
          )}
        />
        
        {/* Invisible target element positioned at the end of the list wrapper */}
        <div ref={loadMoreRef} style={{ height: 1, width: '100%' }} />
      </div>

      {loadingMore && <p aria-busy="true">Loading more items...</p>}

      {showPdf && (
        <Suspense fallback={<p>Loading PDF exporter...</p>}>
          <PdfExport rows={rows} accountId={accountId} />
        </Suspense>
      )}
    </div>
  );
};
