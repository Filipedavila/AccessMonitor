import { useMemo } from 'react';
import {
  evaluationQueryKey,
  useEvaluation,
} from '@/features/evaluation/hooks/useEvaluation';
import type { UseEvaluationResult } from '@/features/evaluation/hooks/useEvaluation';
import type { EvaluationTarget } from '@/features/evaluation/types';
import { processData } from '../summary/processData';
import type { ProcessedDataFull } from '../types';

interface UseReportDataResult extends UseEvaluationResult {
  dataProcess: ProcessedDataFull | null;
  pageCode: string;
}

/** The evaluation of a target, ready to be shown as a report. */
export function useReportData(
  target: EvaluationTarget | null,
): UseReportDataResult {
  const evaluation = useEvaluation(target);
  const { report } = evaluation;
  const [, , targetKey] = evaluationQueryKey(target);

  const dataProcess = useMemo(
    () => (report ? processData(report, targetKey) : null),
    [report, targetKey],
  );

  return {
    ...evaluation,
    dataProcess,
    pageCode: report?.snapshot?.html || 'html',
  };
}
