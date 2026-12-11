import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { pathURL } from '@/config/paths';
import { evaluationQueryKey } from './useEvaluation';
import type { EvaluationTarget } from '../types';
import { HTML_SEGMENT, toRouteState } from './useEvaluationTarget';

/** Opens the report of a newly submitted target. */
export function useStartEvaluation(): (target: EvaluationTarget) => void {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (target) => {
    // A new submission must not show a cached report.
    queryClient.removeQueries({ queryKey: evaluationQueryKey(target) });

    if (target.kind === 'url') {
      navigate(`${pathURL}results/${encodeURIComponent(target.url)}`);
    } else {
      navigate(`${pathURL}results/${HTML_SEGMENT}`, {
        state: toRouteState(target),
      });
    }
  };
}
