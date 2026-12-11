import type { JSX } from 'react';
import { getRuleDetails } from '@/features/report/details/ruleDetails';
import { OccurrencesTable } from '@/features/report/details/OccurrencesTable';
import { RuleSummary } from '@/features/report/details/RuleSummary';
import { EvaluationError } from '@/features/evaluation/EvaluationError';
import './DetailsPage.css';
import { useTranslation } from 'react-i18next';
import { ReportFrame } from '@/features/report/ReportFrame';
import { ReportLoading } from '@/features/report/ReportLoading';

import { useParams } from 'react-router-dom';
import { useReportNavigation } from '@/features/report/hooks/useReportNavigation';

import { useReportData } from '@/features/report/hooks/useReportData';

import { useEvaluationTarget } from '@/features/evaluation/hooks/useEvaluationTarget';
import { pathURL } from '@/config/paths';

export default function DetailsPage(): JSX.Element {
  const { t } = useTranslation();
  const { details } = useParams<{ details: string }>();

  const { target } = useEvaluationTarget();
  const { goBack } = useReportNavigation();

  const { dataProcess, isLoading, report, error, invalidate } =
    useReportData(target);
  const url = dataProcess?.metadata?.url;

  const { messageKey, verdict, occurrences, rows } = getRuleDetails(
    details,
    report?.scoring?.assertionEvidence,
  );
  const message = messageKey
    ? t(messageKey).replace('{{value}}', String(occurrences))
    : '';

  const dataBreadCrumb = [
    { title: 'Access Monitor', href: `${pathURL}` },
    { title: url || 'html', href: '' },
  ];
  // No report yet: don't announce "0 elements".
  if (report) {
    dataBreadCrumb.push({
      title: message.replace(/<[^>]*>/g, ''),
      href: '#',
    });
  }

  return (
    <ReportFrame
      darkThemeClass="dark_mode-details"
      breadcrumb={{ data: dataBreadCrumb, onClick: goBack }}
    >
      <div className="report_container">
        <h1 className="report_container_title mb-5">
          {t('ELEMENT_RESULTS.subtitle')}
        </h1>
      </div>

      {isLoading ? (
        <ReportLoading />
      ) : error ? (
        <EvaluationError error={error} onRetry={() => void invalidate()} />
      ) : report ? (
        <>
          <RuleSummary
            verdict={verdict}
            occurrences={occurrences}
            message={message}
          />

          <div className="tabContent_container-details">
            <OccurrencesTable rows={rows} pageUrl={url} />
          </div>
        </>
      ) : null}
    </ReportFrame>
  );
}
