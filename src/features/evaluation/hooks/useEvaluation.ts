import { useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  evaluateFileStream,
  evaluateHtmlStream,
  evaluateUrlStream,
} from '../api/evaluationStream';
import type { AuditReport } from '../auditReport';
import { EvaluationFailure, toErrorType, toFailedState } from '../errors';
import type {
  ErrorType,
  EvaluationState,
  EvaluationTarget,
  FailedEvent,
  StreamEvent,
} from '../types';

export interface UseEvaluationResult {
  report: AuditReport | null;
  isLoading: boolean;
  /** SSE lifecycle: idle → queued → processing → completed | failed. */
  evaluation: EvaluationState;
  error: ErrorType | null;
  refetch: () => Promise<void>;
  invalidate: () => Promise<void>;
  /** Closes the connection so the server frees the slot. */
  cancel: () => Promise<void>;
}

// A `File` can't be part of a query key.
function targetValue(target: EvaluationTarget | null): string {
  switch (target?.kind) {
    case 'url':
      return target.url;
    case 'html':
      return target.html;
    case 'file':
      return `file:${target.file.name}:${target.file.size}:${target.file.lastModified}`;
    default:
      return '';
  }
}

export const evaluationQueryKey = (
  target: EvaluationTarget | null,
): readonly ['evaluation', 'url' | 'html', string] =>
  [
    'evaluation',
    target?.kind === 'url' ? 'url' : 'html',
    targetValue(target),
  ] as const;

function evaluateTarget(
  target: EvaluationTarget,
  onEvent: (event: StreamEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  switch (target.kind) {
    case 'url':
      return evaluateUrlStream(target.url, onEvent, signal);
    case 'html':
      return evaluateHtmlStream(target.html, onEvent, signal);
    case 'file':
      return evaluateFileStream(target.file, onEvent, signal);
  }
}

export function useEvaluation(
  target: EvaluationTarget | null,
): UseEvaluationResult {
  const queryKey = evaluationQueryKey(target);
  const queryClient = useQueryClient();
  const [stream, setStream] = useState<EvaluationState>({ phase: 'idle' });

  const query = useQuery<AuditReport>({
    queryKey,
    // `signal` aborts when the last observer leaves or on cancelQueries,
    // closing the fetch so the server frees the slot.
    queryFn: async ({ signal }): Promise<AuditReport> => {
      let report: AuditReport | undefined;
      let failure: FailedEvent | undefined;
      setStream({ phase: 'idle' });

      const onEvent = (ev: StreamEvent): void => {
        switch (ev.event) {
          case 'queued':
            setStream({ phase: 'queued', queue: ev.data });
            break;
          case 'processing':
            setStream({ phase: 'processing', info: ev.data });
            break;
          case 'completed':
            report = ev.data;
            break;
          case 'failed':
            failure = ev.data;
            break;
        }
      };

      if (!target) throw new Error('No evaluation target');
      await evaluateTarget(target, onEvent, signal);

      if (failure) throw new EvaluationFailure(failure);
      if (!report) throw new SyntaxError('Response without a report');

      if (target.kind !== 'url') {
        // Detail and code screens open with `snapshot.html` as their source:
        // seeding that key avoids evaluating the same page again.
        queryClient.setQueryData(
          evaluationQueryKey({ kind: 'html', html: report.snapshot.html }),
          report,
        );
      }
      return report;
    },
    enabled: target !== null,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: false, // one request per evaluation: never re-evaluate silently
    throwOnError: false,
  });

  const report = query.data ?? null;

  const error: ErrorType | null = query.isError
    ? toErrorType(query.error)
    : null;

  const evaluation: EvaluationState = report
    ? { phase: 'completed', report }
    : query.isError
      ? toFailedState(query.error)
      : stream;

  const refetch = useCallback(async (): Promise<void> => {
    await query.refetch();
  }, [query]);

  const invalidate = useCallback(async (): Promise<void> => {
    queryClient.removeQueries({ queryKey });
    await query.refetch();
  }, [queryClient, queryKey, query]);

  const cancel = useCallback(async (): Promise<void> => {
    await queryClient.cancelQueries({ queryKey });
  }, [queryClient, queryKey]);

  return {
    report,
    isLoading: query.isLoading || query.isFetching,
    evaluation,
    error,
    refetch,
    invalidate,
    cancel,
  };
}
