import { ruleset } from '@a12e/accessmonitor-rulesets';
import { describe, expect, it } from 'vitest';
import type { EvaluationReport } from '@/features/evaluation/auditReport';
import { processData } from './processData';

const [ruleKey, rule] = Object.entries(
  ruleset as unknown as Record<string, { level: string }>,
)[0]!;

function reportWith(
  overrides: {
    sizeInBytes?: number;
    rulesOccurrences?: Record<string, number>;
  } = {},
): EvaluationReport {
  return {
    metadata: {
      title: 'A title',
      url: 'https://site.pt/',
      evaluatedAt: '2026-01-01',
    },
    snapshot: {
      html: '<html lang="pt"></html>',
      sizeInBytes: overrides.sizeInBytes ?? 100,
      hash: 'h',
    },
    telemetry: {
      elementCounters: {},
      roles: {},
      tagCounter: {},
      totalHtmlTags: 12,
    },
    scoring: {
      conform: '0',
      totalTests: 1,
      score: '7.5',
      rulesOccurrences: overrides.rulesOccurrences ?? {},
      assertionEvidence: {},
      conformanceResults: {},
    },
  };
}

describe('processData', () => {
  it('returns null when there is no report', () => {
    expect(processData(null, 'https://site.pt')).toBeNull();
    expect(processData(undefined, 'https://site.pt')).toBeNull();
  });

  it('copies the page facts into the metadata', () => {
    const { metadata } = processData(reportWith(), 'ignored')!;

    expect(metadata).toMatchObject({
      url: 'https://site.pt/',
      title: 'A title',
      n_elements: 12,
      score: '7.5',
      last_update: '2026-01-01',
    });
  });

  it('falls back to the requested url when the report has none', () => {
    const report = reportWith();
    const withoutUrl = {
      ...report,
      metadata: { ...report.metadata, url: undefined },
    } as unknown as EvaluationReport;

    expect(processData(withoutUrl, 'https://fallback.pt')!.metadata.url).toBe(
      'https://fallback.pt',
    );
  });

  it.each([
    [500, '500 bytes'],
    [2048, '2 KB'],
    [5 * 1048576, '5 MB'],
  ])('formats %i bytes as %s', (sizeInBytes, expected) => {
    expect(processData(reportWith({ sizeInBytes }), '')!.metadata.size).toBe(
      expected,
    );
  });

  it('reports only the rules that occurred', () => {
    const none = processData(reportWith(), '')!;
    const one = processData(
      reportWith({ rulesOccurrences: { [ruleKey]: 1 } }),
      '',
    )!;

    expect(none.results).toEqual([]);
    expect(one.results.map((result) => result.msg)).toEqual([ruleKey]);
    expect(one.metadata.count_results).toBe(1);
  });

  it('counts each occurring rule once, under its level and colour', () => {
    const { results, infoak } = processData(
      reportWith({ rulesOccurrences: { [ruleKey]: 3 } }),
      '',
    )!;
    const level = rule.level.toUpperCase() as 'A' | 'AA' | 'AAA';
    const { color } = results[0]!;

    expect(infoak[level][color]).toBe(1);
  });
});
