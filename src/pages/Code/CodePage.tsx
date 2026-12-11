import './CodePage.css';
import { CodeHeader } from '@/features/report/code/CodeHeader';
import { SourceCode } from '@/features/report/code/SourceCode';
import { useReportNavigation } from '@/features/report/hooks/useReportNavigation';
import { EvaluationError } from '@/features/evaluation/EvaluationError';
import { Button, Icon } from '@a12e/accessmonitor-ds';
import { ReportFrame } from '@/features/report/ReportFrame';
import { ReportLoading } from '@/features/report/ReportLoading';
import { ReportActions } from '@/features/report/ReportActions';

import { useTranslation } from 'react-i18next';
import type { JSX } from 'react';
import { useReportData } from '@/features/report/hooks/useReportData';

import { downloadCsv } from '@/features/report/downloadCsv';

import { useEvaluationTarget } from '@/features/evaluation/hooks/useEvaluationTarget';
import { pathURL } from '@/config/paths';

export default function CodePage(): JSX.Element {
  const { t } = useTranslation();

  const { target } = useEvaluationTarget();
  const { goBack } = useReportNavigation();

  // Same cache key as the report: it only re-evaluates when opened directly.
  const { dataProcess, isLoading, pageCode, error, invalidate } =
    useReportData(target);

  const pageName = dataProcess?.metadata?.url || 'html';

  const dataBreadCrumb = [
    { title: 'AccessMonitor', href: `${pathURL}` },
    {
      title: pageName,
      href: '',
    },
    {
      title: t('HEADER.NAV.code'),
    },
  ];

  return (
    <ReportFrame
      darkThemeClass="dark_mode-code"
      breadcrumb={{ data: dataBreadCrumb, onClick: goBack }}
      showYouAreHere={false}
    >
      <div className="report_container">
        <CodeHeader pageName={pageName} />
        {isLoading ? (
          <ReportLoading />
        ) : !error ? (
          <ReportActions>
            <Button
              size="md"
              variant="secondary"
              text={t('RESULTS.actions.back')}
              iconLeft={<Icon name="AMA-SetacurtaoficialEsq-Line" />}
              onClick={goBack}
            />
            <Button
              size="md"
              id="btn-download-code"
              variant="secondary"
              text={t('RESULTS.actions.download')}
              iconRight={<Icon name="AMA-DownloadSetacurta-Line" />}
              onClick={() => downloadCsv(dataProcess, t)}
              download="eval.csv"
            />
          </ReportActions>
        ) : (
          <EvaluationError error={error} onRetry={() => void invalidate()} />
        )}
      </div>
      {!isLoading && !error ? <SourceCode code={pageCode} /> : null}
    </ReportFrame>
  );
}
