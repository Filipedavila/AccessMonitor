import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';

export function CodeHeader({ pageName }: { pageName: string }): JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <div className="acess_monitor" lang="en">
        AccessMonitor
      </div>
      <h1 className="report_container_title py-3">{pageName}</h1>
      <p className="report_container_subtitle">{t('HEADER.NAV.code')}</p>
    </>
  );
}
