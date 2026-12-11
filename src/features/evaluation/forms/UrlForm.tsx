import { useState, type ChangeEvent, type FormEvent, type JSX } from 'react';
import { validateURL } from './validation';
import { useStartEvaluation } from '../hooks/useStartEvaluation';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/context/useTheme';

import { Button, Icon, Input } from '@a12e/accessmonitor-ds';

export function UrlForm(): JSX.Element {
  const [url, setURL] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();
  const { t } = useTranslation();
  const startEvaluation = useStartEvaluation();

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    setURL(value);
    setError(validateURL(value) ? null : t('HOME_PAGE.url_error'));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (error || !validateURL(url)) {
      return;
    }
    startEvaluation({ kind: 'url', url });
  };

  const isDisabled = (): boolean => {
    return !validateURL(url) || !url;
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        darkTheme={theme}
        id="url"
        label={t('HOME_PAGE.url_label')}
        placeholder="http(s)"
        type="url"
        error={error ?? undefined}
        onChange={handleUrlChange}
      />
      <Button
        darkTheme={theme}
        text={t('HOME_PAGE.submit')}
        size="lg"
        id="btn-url"
        disabled={isDisabled()}
        iconRight={<Icon name="AMA-Setalongaoficial-Line" />}
        type="submit"
      />
    </form>
  );
}
