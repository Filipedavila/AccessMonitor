import { useTranslation } from 'react-i18next';
import {
  useState,
  useRef,
  type ChangeEvent,
  type FormEvent,
  type JSX,
} from 'react';

import { useTheme } from '@/context/useTheme';
import { useStartEvaluation } from '../hooks/useStartEvaluation';
import { findHtmlFileProblem } from './validation';
import './fileForm.css';

import { Button, Icon } from '@a12e/accessmonitor-ds';

export function FileForm(): JSX.Element {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const startEvaluation = useStartEvaluation();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = (): void => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const selected = event.target.files?.[0] ?? null;
    const problem = selected ? findHtmlFileProblem(selected) : null;
    setFile(problem ? null : selected);
    setError(problem ? t(`HOME_PAGE.file_${problem}_error`) : null);
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (file) startEvaluation({ kind: 'file', file });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label
          htmlFor={'escrever_ficheiro'}
          className="margin-bottom upload_label"
        >
          {t('HOME_PAGE.file_title')}
        </label>
        <div className="input-group mb-3 d-flex justify-content-start align-items-start">
          <button className="btn" type="button" onClick={handleButtonClick}>
            {t('HOME_PAGE.file_label')}
          </button>
          <input
            id={'escrever_ficheiro'}
            ref={fileInputRef}
            type="file"
            className="form-control"
            aria-label="Upload"
            accept=".html,.htm,text/html"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'escrever_ficheiro_erro' : undefined}
            onChange={handleChange}
          />
        </div>
        {error && (
          <p id="escrever_ficheiro_erro" role="alert">
            {error}
          </p>
        )}
      </div>

      <Button
        darkTheme={theme}
        text={t('HOME_PAGE.submit')}
        size="lg"
        id="btn-upload"
        disabled={!file}
        iconRight={<Icon name="AMA-Setalongaoficial-Line" />}
        type="submit"
      />
    </form>
  );
}
