import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { Gauge, StatsTable } from '@a12e/accessmonitor-ds';
import { useTheme } from '@/context/useTheme';
import type { ProcessedDataFull } from '../types';

interface ReportSummaryProps {
  report: ProcessedDataFull;
  elementCount: number;
}

function formatScore(score: number | string | undefined): string {
  const formatted = String(score ?? '0');
  return formatted === '10.0' ? '10' : formatted;
}

export function ReportSummary({
  report,
  elementCount,
}: ReportSummaryProps): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { metadata } = report;
  const score = formatScore(metadata.score);

  return (
    <section className="sumary_container bg-white">
      <h2>{t('RESULTS.summary.title')}</h2>
      <div className="d-flex flex-row mt-5 mb-5 justify-content-between container_uri_chart">
        <div className="chart_container">
          <Gauge
            percentage={score}
            darkTheme={theme}
            title={[t('RESULTS.summary.score')]}
            screenReaderTitle={t('RESULTS.summary.gauge.title', {
              value: score,
            })}
          />
        </div>
        <div className="resume_info_about_uri d-flex flex-column gap-4">
          <div className="d-flex flex-column">
            <span>URL</span>
            <span className="break_url">{metadata.url}</span>
          </div>

          <div className="d-flex flex-column">
            <span>{t('RESULTS.summary.metadata.title_label')}</span>
            <span>{metadata.title}</span>
          </div>
        </div>
      </div>
      <div className="d-flex flex-row justify-content-between size_and_table_container">
        <div className="size_container d-flex flex-column gap-4">
          <div className="d-flex flex-column">
            <span>{elementCount || ''}</span>
            <span>{t('RESULTS.summary.metadata.n_elements_label')}</span>
          </div>

          <div className="d-flex flex-column">
            <span>{metadata.size}</span>
            <span>{t('RESULTS.summary.metadata.page_size_label')}</span>
          </div>
        </div>
        <div className="table_container_sumary">
          <StatsTable
            data={{ data: report }}
            darkTheme={theme}
            ok={t('RESULTS.summary.table.labels.ok')}
            warning={t('RESULTS.summary.table.labels.warn')}
            error={t('RESULTS.summary.table.labels.err')}
            title={t('RESULTS.summary.table.title')}
            caption={t('RESULTS.summary.metadata.caption')}
            type={t('RESULTS.summary.table.typeLabel')}
          />
        </div>
      </div>
    </section>
  );
}
