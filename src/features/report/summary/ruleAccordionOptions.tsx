import type { JSX } from 'react';
import type { TFunction } from 'i18next';
import type { AccordionOption } from '@a12e/accessmonitor-ds';
import { RuleAccordionBody } from './RuleAccordionBody';
import type {
  Level,
  ProcessedDataFull,
  SuccessCriterion,
  TestResult,
} from '../types';

export function ruleAccordionOptions(
  t: TFunction,
  data: ProcessedDataFull | null,
): AccordionOption[] {
  if (!data) return [];

  return data.results
    .map((result: TestResult): AccordionOption | null => {
      const testResultType = result.value === 1 ? 's' : 'p';
      const testResult = t(`TESTS_RESULTS.${result.msg}.${testResultType}`);

      if (!testResult) {
        return null;
      }

      const sc_text =
        result.ref_related_sc && result.ref_related_sc.length > 0
          ? result.ref_related_sc.map(
              (item: SuccessCriterion): string => item.sc,
            )
          : null;

      let iconName: string;
      if (result.color === 'err') {
        iconName = 'AMA-Wrong-Line';
      } else if (result.color === 'war') {
        iconName = 'AMA-Middle-Line';
      } else {
        iconName = 'AMA-Check-Line';
      }

      let tdClassName: string;
      if (result.color === 'err') {
        tdClassName = 'error-cell';
      } else if (result.color === 'war') {
        tdClassName = 'warning-cell';
      } else {
        tdClassName = 'success-cell';
      }

      const title: JSX.Element = (
        <span
          className="custom-title"
          dangerouslySetInnerHTML={{
            __html: testResult.replace('{{value}}', String(result.value)),
          }}
        />
      );

      return {
        id: result.msg,
        lvl: result.lvl as Level,
        cs: sc_text,
        iconName,
        tdClassName,
        ele: result.tech_list?.ele,
        title,
        ref_website: result.ref_website,
        component: <RuleAccordionBody result={result} />,
      };
    })
    .filter((option): option is AccordionOption => option !== null);
}
