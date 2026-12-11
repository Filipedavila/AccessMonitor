import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Icon } from '@a12e/accessmonitor-ds';

import { EvaluationError } from '@/features/evaluation/EvaluationError';
import { pathURL } from '@/config/paths';
import { useTheme } from '@/context/useTheme';
import { useEvaluationTarget } from '@/features/evaluation/hooks/useEvaluationTarget';
import { ReportFrame } from '@/features/report/ReportFrame';
import { ReportLoading } from '@/features/report/ReportLoading';
import { ReportActions } from '@/features/report/ReportActions';
import { SeePageMenu } from '@/features/report/SeePageMenu';
import { ReportResults } from '@/features/report/summary/ReportResults';
import { ReportSummary } from '@/features/report/summary/ReportSummary';
import { downloadCsv } from '@/features/report/downloadCsv';
import { useReportNavigation } from '@/features/report/hooks/useReportNavigation';
import { useReportData } from '@/features/report/hooks/useReportData';
import { QueueStatus } from '@/features/evaluation/QueueStatus';
import './ReportPage.css';

export default function ReportPage(): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const { target } = useEvaluationTarget();
  const {
    dataProcess,
    isLoading,
    evaluation,
    report,
    error,
    invalidate,
    cancel,
  } = useReportData(target);
  const { goHome, seeCode, openRule } = useReportNavigation();

  const reRequest = (): void => void invalidate();
  const cancelEvaluation = async (): Promise<void> => {
    await cancel();
    goHome();
  };

  // Pasted HTML and files report no web address.
  const pageUrl = dataProcess?.metadata.url.match(/^https?:\/\//)
    ? dataProcess.metadata.url
    : undefined;

  const dataBreadCrumb = [
    { title: 'AccessMonitor', href: `${pathURL}` },
    {
      title: dataProcess?.metadata?.url || 'html',
      href: dataProcess?.metadata?.url,
    },
  ];

  return (
    <ReportFrame
      darkThemeClass="dark_mode-resume"
      breadcrumb={{ data: dataBreadCrumb }}
    >
      <div className="report_container">
        <h1 className="report_container_subtitle">{t('RESULTS.title')}</h1>
        {isLoading ? (
          <ReportLoading>
            <QueueStatus
              evaluation={evaluation}
              theme={theme}
              onCancel={() => void cancelEvaluation()}
            />
          </ReportLoading>
        ) : error ? (
          <EvaluationError error={error} onRetry={reRequest} />
        ) : (
          <ReportActions>
            <Button
              size="md"
              text={t('RESULTS.actions.re_evaluate')}
              iconRight={<Icon name="AMA-Reload-Line" />}
              onClick={reRequest}
            />
            <SeePageMenu onSeeCode={seeCode} pageUrl={pageUrl} />
            <Button
              size="md"
              text={t('RESULTS.actions.download')}
              iconRight={<Icon name="AMA-DownloadSetacurta-Line" />}
              onClick={() => downloadCsv(dataProcess, t)}
              download="eval.csv"
            />
          </ReportActions>
        )}
      </div>
      {!isLoading && !error && dataProcess && (
        <>
          <ReportSummary
            report={dataProcess}
            elementCount={report?.telemetry?.totalHtmlTags ?? 0}
          />
          <ReportResults report={dataProcess} onOpenRule={openRule} />
        </>
      )}
    </ReportFrame>
  );
}
