import type { JSX, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingComponent } from '@a12e/accessmonitor-ds';
import { useTheme } from '@/context/useTheme';

/** Placeholder card while a report is being obtained. */
export function ReportLoading({
  children,
}: {
  children?: ReactNode;
}): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <section className="loading_container bg-white">
      {children ?? (
        <LoadingComponent loadingText={t('MISC.loading')} darkTheme={theme} />
      )}
    </section>
  );
}
