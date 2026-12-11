import type { JSX, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Icon } from '@a12e/accessmonitor-ds';
import { pathURL } from '@/config/paths';
import './reportActions.css';

/** "Evaluate another page" plus the actions specific to each screen. */
export function ReportActions({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const evaluateNewPage = (): void => {
    queryClient.clear();
    navigate(pathURL);
  };

  return (
    <div className="report_actions">
      <Button
        size="md"
        text={t('HEADER.evaluate_new_page')}
        iconRight={<Icon name="AMA-Setalongaoficial-Line" />}
        onClick={evaluateNewPage}
      />
      <div className="report_actions_group">{children}</div>
    </div>
  );
}
