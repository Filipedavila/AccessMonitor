import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import type { ErrorType } from '../types';

interface EvaluationErrorProps {
  error: ErrorType;
  onRetry: () => void;
}

export function EvaluationError({
  error,
  onRetry,
}: EvaluationErrorProps): JSX.Element {
  const { t } = useTranslation();

  return (
    <div className="error_container" role="alert">
      <h3>
        {t(`MISC.errors.${error}`, {
          defaultValue: t('MISC.unexpected_error'),
        })}
      </h3>
      <button type="button" onClick={onRetry}>
        {t('RESULTS.actions.re_evaluate')}
      </button>
    </div>
  );
}
