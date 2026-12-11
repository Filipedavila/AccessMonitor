import { useLocation, useParams } from 'react-router-dom';
import type { EvaluationRouteState, EvaluationTarget } from '../types';

/** Route segment for pasted HTML and uploaded files. */
export const HTML_SEGMENT = 'html';

export function toRouteState(
  target: EvaluationTarget | null,
): EvaluationRouteState | null {
  if (target?.kind === 'file') return { file: target.file };
  if (target?.kind === 'html') return { contentHtml: target.html };
  return null;
}

function toTarget(
  content: string | undefined,
  state: EvaluationRouteState | null,
): EvaluationTarget | null {
  if (!content) return null;
  if (content !== HTML_SEGMENT) return { kind: 'url', url: content };
  if (state?.file) return { kind: 'file', file: state.file };
  if (state?.contentHtml) return { kind: 'html', html: state.contentHtml };
  return null;
}

export function useEvaluationTarget(): {
  /** `null` when there is nothing to evaluate, e.g. HTML lost on reload. */
  target: EvaluationTarget | null;
  isHtml: boolean;
} {
  const { content } = useParams<{ content: string }>();
  const state = useLocation().state as EvaluationRouteState | null;

  return {
    target: toTarget(content, state),
    isHtml: content === HTML_SEGMENT,
  };
}
