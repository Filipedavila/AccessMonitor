import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@a12e/accessmonitor-ds';
import type { RuleDetailsData } from './ruleDetails';

const VERDICT_STYLES = {
  failed: { icon: 'AMA-Wrong-Line', className: 'error-cell' },
  warning: { icon: 'AMA-Middle-Line', className: 'warning-cell' },
  passed: { icon: 'AMA-Check-Line', className: 'success-cell' },
};

interface RuleSummaryProps {
  verdict: RuleDetailsData['verdict'];
  occurrences: number;
  /** Translated sentence from our own locale files, may contain markup. */
  message: string;
}

export function RuleSummary({
  verdict,
  occurrences,
  message,
}: RuleSummaryProps): JSX.Element {
  const { t } = useTranslation();
  const { icon, className } = VERDICT_STYLES[verdict ?? 'passed'];

  return (
    <div className="bg-white show_details">
      <div className="d-flex flex-row justify-content-between align-items-center show_details-container">
        <div className="d-flex flex-row align-items-center">
          <div
            className={`d-flex align-items-center justify-content-center m-2 p-3 ${className}`}
          >
            <Icon name={icon} />
          </div>

          <span
            className="textHeader ama-typography-body-large bold"
            dangerouslySetInnerHTML={{ __html: message }}
          />
        </div>

        <div className="result_left_container">
          <span className="ama-typography-display-6 bold p-2 ps-4">
            {occurrences}
          </span>
          <span className="ama-typography-body p-2">
            {t('ELEMENT_RESULTS.total_elements')}
          </span>
        </div>
      </div>
    </div>
  );
}
