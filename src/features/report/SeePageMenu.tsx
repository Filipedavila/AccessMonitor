import { useEffect, useId, useRef, useState, type JSX } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Icon } from '@a12e/accessmonitor-ds';

interface SeePageMenuProps {
  onSeeCode: () => void;
  /** Missing for pasted HTML and uploaded files, which have no page to open. */
  pageUrl?: string;
}

export function SeePageMenu({
  onSeeCode,
  pageUrl,
}: SeePageMenuProps): JSX.Element {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      containerRef.current?.querySelector('button')?.focus();
    };
    const closeOnOutsideClick = (event: PointerEvent): void => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
    };
  }, [isOpen]);

  return (
    <div className="see_page_menu" ref={containerRef}>
      <Button
        size="md"
        text={t('RESULTS.actions.see_page')}
        iconRight={
          <Icon name={isOpen ? 'AMA-SetaCima3-Line' : 'AMA-SetaBaixo3-Line'} />
        }
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={listId}
      />
      <ul id={listId} className="see_page_menu_list" hidden={!isOpen}>
        <li>
          <button type="button" onClick={onSeeCode}>
            <span>{t('RESULTS.actions.pagecode')}</span>
            <Icon name="AMA-Code-Line" />
          </button>
        </li>
        {pageUrl && (
          <li>
            <a href={pageUrl} rel="noreferrer">
              <span>{t('RESULTS.actions.open_webpage')}</span>
              <Icon name="AMA-Externo-Line" />
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
