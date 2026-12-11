import type { JSX, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Breadcrumb } from '@a12e/accessmonitor-ds';
import type { BreadcrumbProps } from '@a12e/accessmonitor-ds';
import { useTheme } from '@/context/useTheme';

interface ReportFrameProps {
  /** Class that scopes the dark theme rules of the page. */
  darkThemeClass: string;
  breadcrumb: Pick<BreadcrumbProps, 'data' | 'onClick'>;
  /** Announces the current location in the breadcrumb. */
  showYouAreHere?: boolean;
  children: ReactNode;
}

/** What the report screens share: theme class and breadcrumb. */
export function ReportFrame({
  darkThemeClass,
  breadcrumb,
  showYouAreHere = true,
  children,
}: ReportFrameProps): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <div className={`container ${theme === 'light' ? '' : darkThemeClass}`}>
      <div className="link_breadcrumb_container">
        <Breadcrumb
          {...breadcrumb}
          darkTheme={theme}
          tagHere={showYouAreHere ? t('HEADER.DROPDOWN.youarehere') : undefined}
        />
      </div>
      {children}
    </div>
  );
}
