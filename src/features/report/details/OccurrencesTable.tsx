import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import type { OccurrenceRow } from './ruleDetails';
import { ElementPreview } from './ElementPreview';
import './occurrencesTable.css';

interface OccurrencesTableProps {
  rows: OccurrenceRow[];
  pageUrl: string | undefined;
}

export function OccurrencesTable({
  rows,
  pageUrl,
}: OccurrencesTableProps): JSX.Element {
  const { t } = useTranslation();

  return (
    <table className="table1 table">
      <caption className="visually-hidden">
        {t('ELEMENT_RESULTS.result.caption')}
      </caption>
      <thead>
        <tr>
          <th scope="col" className="th_size">
            {t('ELEMENT_RESULTS.result.ocurrenceNumber')}
          </th>
          <th scope="col">{t('ELEMENT_RESULTS.result.ocurrenceDetail')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item, index) => (
          <tr key={index}>
            <td className="ama-typography-display-4 align-middle text-center">
              {index + 1}
            </td>
            <td>
              <dl className="text-start">
                <dt className="mb-2">{t('ELEMENT_RESULTS.result.element')}</dt>
                <dd className="mb-4">{item.tagName}</dd>
                <dt className="mb-2">{t('ELEMENT_RESULTS.result.code')}</dt>
                <dd className="mb-4">
                  <code>{item.htmlCode}</code>
                </dd>
                <dt>{t('ELEMENT_RESULTS.result.content')}</dt>
                <dd className="mb-4">
                  <ElementPreview htmlCode={item.htmlCode} pageUrl={pageUrl} />
                </dd>
                <dt className="mb-2">{t('ELEMENT_RESULTS.result.location')}</dt>
                <dd>{item.pointer}</dd>
              </dl>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
