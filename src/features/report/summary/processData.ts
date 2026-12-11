import {
  ruleset,
  testColors,
  successCriteria,
} from '@a12e/accessmonitor-rulesets';
import { refWebsite, testView } from './ruleLinks';
import type { EvaluationReport } from '@/features/evaluation/auditReport';
import type {
  Level,
  ProcessedDataFull,
  SuccessCriterion,
  TestColor,
  TestResult,
  TestResultCode,
} from '../types';

interface RulesetEntry {
  test: string;
  level: string;
  ref: string;
  elem: string;
  scs: string[];
}

interface SuccessCriterionEntry {
  level: string;
  name: string;
}

const typedRuleset = ruleset as unknown as Record<string, RulesetEntry>;
const typedTestColors = testColors as unknown as Record<string, TestResultCode>;
const typedSuccessCriteria = successCriteria as unknown as Record<
  string,
  SuccessCriterionEntry
>;

// Third-party value rendered as HTML: only well-formed language tags pass.
const LANGUAGE_TAG = /^[A-Za-z0-9-]+$/;

function getDocumentLanguage(html: string): string {
  const root = new DOMParser().parseFromString(
    html,
    'text/html',
  ).documentElement;
  const lang = (
    root.getAttribute('lang') ??
    root.getAttribute('xml:lang') ??
    ''
  ).trim();

  return LANGUAGE_TAG.test(lang) ? lang : '';
}

function convertBytes(length: number) {
  if (length < 1024) {
    return length + ' bytes';
  } else if (length < 1024000) {
    return Math.round(length / 1024) + ' KB';
  } else {
    return Math.round(length / 1048576) + ' MB';
  }
}

export function processData(
  report: EvaluationReport | null | undefined,
  url: string,
): ProcessedDataFull | null {
  if (report === null || report === undefined) {
    return null;
  }

  const metadata = report.metadata ?? {};
  const snapshot = report.snapshot ?? {};
  const telemetry = report.telemetry ?? {};
  const scoring = report.scoring ?? {};

  const elems = (telemetry.elementCounters ?? {}) as Record<string, unknown>;
  const results = (scoring.rulesOccurrences ?? {}) as Record<string, unknown>;

  const datax: ProcessedDataFull = {
    metadata: {
      url: String(metadata.url ?? url ?? ''),
      title: String(metadata.title ?? ''),
      n_elements: telemetry.totalHtmlTags ?? 0,
      score: (scoring.score as number | string) ?? 0,
      size: convertBytes(Number(snapshot.sizeInBytes ?? 0)),
      last_update: String(metadata.evaluatedAt ?? ''),
      count_results: Object.keys(results).length,
      validator: false,
    },
    results: [],
    infoak: {
      A: { ok: 0, err: 0, war: 0 },
      AA: { ok: 0, err: 0, war: 0 },
      AAA: { ok: 0, err: 0, war: 0 },
    },
  };

  for (const test in typedRuleset) {
    if (!test) continue;
    if (!results[test]) continue;

    const entry = typedRuleset[test];
    let tes = entry.test;
    const lev = entry.level;
    const ref = entry.ref;
    const ele = entry.elem;

    let color: TestColor;
    const colorCode = typedTestColors[test];
    if (colorCode === 'R') {
      color = 'err';
    } else if (colorCode === 'Y') {
      color = 'war';
    } else {
      color = 'ok';
    }

    const level = lev.toUpperCase() as Level;
    datax.infoak[level][color]++;

    let tnum: number | string;

    if (elems[tes] !== undefined) {
      if (tes === 'titleOk') {
        tnum = String(metadata.title ?? '');
      } else if (tes === 'lang') {
        tnum = getDocumentLanguage(String(snapshot.html ?? ''));
      } else if (tes === 'langNo') {
        tnum = 'lang';
      } else if (tes === 'titleLong') {
        tnum = String(metadata.title ?? '').length;
      } else {
        tnum = elems[tes] as number | string;
      }
    } else if (tes === 'imgAltNo') {
      tnum = elems['img'] as number | string;
      tes = 'img';
    } else if (tes === 'inputLabelNo') {
      tnum = elems['label'] as number | string;
    } else {
      tnum = elems[ele] as number | string;
    }

    const result: TestResult = {
      ico: 'assets/images/ico' + color + '.png',
      color,
      lvl: level,
      msg: test,
      ref,
      ref_website: refWebsite(ref),
      relation: /^[A-Za-z]\d+$|^[A-Z]{4}\d+$/.test(ref)
        ? 'relationT'
        : 'relationACT',
      ref_related_sc: [],
      value: tnum,
      prio: color === 'ok' ? 3 : color === 'err' ? 1 : 2,
      tech_list: testView(tes, tes, tes, color, tnum, url),
    };

    const scstmp = entry.scs;
    for (let s of scstmp) {
      s = s.trim();
      if (s !== '') {
        const scEntry = typedSuccessCriteria[s];
        if (scEntry) {
          const li: SuccessCriterion = {
            sc: s,
            lvl: scEntry.level,
            link:
              'https://www.w3.org/WAI/WCAG21/Understanding/' +
              scEntry.name +
              '.html',
          };
          result.ref_related_sc.push(li);
        }
      }
    }

    datax.results.push(result);
  }

  return datax;
}
