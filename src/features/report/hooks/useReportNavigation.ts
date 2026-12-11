import { useNavigate, useParams } from 'react-router-dom';
import { pathURL } from '@/config/paths';
import {
  HTML_SEGMENT,
  toRouteState,
  useEvaluationTarget,
} from '@/features/evaluation/hooks/useEvaluationTarget';

const EXTERNAL_LINK = /^https?:\/\//;

export function useReportNavigation(): {
  goHome: () => void;
  /** Returns to the report from one of its sub-pages. */
  goBack: () => void;
  seeCode: () => void;
  openRule: (rule: string) => void;
} {
  const navigate = useNavigate();
  const { content } = useParams<{ content: string }>();
  const { target, isHtml } = useEvaluationTarget();
  const reportPath = `${pathURL}results/${
    isHtml ? HTML_SEGMENT : encodeURIComponent(content ?? '')
  }`;

  // Pasted HTML and files only exist in the route state, so it travels along.
  const navigateKeepingTarget = (path: string): void => {
    navigate(path, isHtml ? { state: toRouteState(target) } : undefined);
  };

  return {
    goHome: () => navigate(pathURL),
    goBack: () => navigateKeepingTarget(reportPath),
    seeCode: () => navigateKeepingTarget(`${reportPath}/code`),
    openRule: (rule) => {
      // Some rules link to an external validator instead of a detail page.
      if (EXTERNAL_LINK.test(rule)) {
        window.open(rule, '_blank');
        return;
      }
      navigateKeepingTarget(`${reportPath}/${rule}`);
    },
  };
}
