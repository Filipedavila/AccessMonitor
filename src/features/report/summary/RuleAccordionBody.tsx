import type { JSX } from 'react';
import { useTranslation } from 'react-i18next';
import type { TestResult } from '../types';

export function RuleAccordionBody({
  result,
}: {
  result: TestResult;
}): JSX.Element {
  const { t } = useTranslation();

  const additionalInfo = t(`TXT_TECHNIQUES.${result.ref}`) || '';
  const additionalInfoLink = t(`TECHS.${result.ref}`) || '';
  const additionalInfoWagError = t(`TECHFAIL.${result.relation}`) || '';

  return (
    <div className="content_info">
      <div className="d-flex flex-column">
        <div dangerouslySetInnerHTML={{ __html: additionalInfo }} />
        <a
          href={result.ref_website}
        >{`${result.ref}: ${additionalInfoLink}`}</a>
        <span>{additionalInfoWagError}</span>
      </div>

      <div className="criterio d-block">
        {result.ref_related_sc.length > 0 && (
          <ul className="d-flex flex-column">
            {result.ref_related_sc.map(({ sc, lvl, link }, index) => (
              <li key={index}>
                Critérios de sucesso: {sc}
                <span>
                  <i>(Nível {lvl})</i>
                </span>
                <a href={link} className="fw-normal m-1">
                  Noções sobre o CS {sc}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
