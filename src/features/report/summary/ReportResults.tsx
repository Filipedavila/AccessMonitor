import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { TableComponent } from '@a12e/accessmonitor-ds';
import { useTheme } from '@/context/useTheme';
import { ruleAccordionOptions } from './ruleAccordionOptions';
import type { ProcessedDataFull } from '../types';

interface ReportResultsProps {
  report: ProcessedDataFull;
  onOpenRule: (rule: string) => void;
}

export function ReportResults({
  report,
  onOpenRule,
}: ReportResultsProps): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <section className="bg-white avaliation_container">
      <h2 className="avaliation_title mb-3">{t('RESULTS.results.title')}</h2>
      <TableComponent
        data={ruleAccordionOptions(t, report)}
        onClick={onOpenRule}
        imageTitlesCallback={(img: string) =>
          t(`RESULTS.results.image_title.${img}`)
        }
        caption={t('RESULTS.results.caption')}
        headingLevel="h3"
        col1={t('RESULTS.results.practice')}
        col2={t('RESULTS.results.lvl')}
        col3={t('RESULTS.results.details')}
        lvlTitle={t('RESULTS.results.lvl') + ': '}
        ariaLabel={t('RESULTS.results.details')}
        darkTheme={theme}
        ariaLabels={{
          button: t('RESULTS.results.details'),
          A: t('RESULTS.results.ariaLabels.A'),
          AA: t('RESULTS.results.ariaLabels.AA'),
          AAA: t('RESULTS.results.ariaLabels.AAA'),
        }}
      />
    </section>
  );
}
