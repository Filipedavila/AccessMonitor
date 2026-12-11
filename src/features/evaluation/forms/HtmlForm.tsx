import { useState, type ChangeEvent, type FormEvent, type JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { useStartEvaluation } from '../hooks/useStartEvaluation';
import { useTheme } from '@/context/useTheme';

import { TextArea, Button, Icon } from '@a12e/accessmonitor-ds';

export function HtmlForm(): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [htmlValue, setHtmlValue] = useState<string>('');
  const startEvaluation = useStartEvaluation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    startEvaluation({ kind: 'html', html: htmlValue });
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextArea
        darkTheme={theme}
        id="html"
        label={t('HOME_PAGE.html_label')}
        placeholder={t('HOME_PAGE.html_placeholder')}
        value={htmlValue}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
          setHtmlValue(e.target.value)
        }
      />

      <Button
        darkTheme={theme}
        text={t('HOME_PAGE.submit')}
        size="lg"
        id="btn-html"
        disabled={htmlValue === ''}
        type="submit"
        iconRight={<Icon name="AMA-Setalongaoficial-Line" />}
      />
    </form>
  );
}
