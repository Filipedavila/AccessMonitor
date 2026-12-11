import { ruleset } from '@a12e/accessmonitor-rulesets';
import type {
  AssertionEvidence,
  AssertionEvidenceItem,
} from '@/features/evaluation/auditReport';

interface RulesetEntry {
  test: string;
  ref: string;
}

const rules = ruleset as unknown as Record<string, RulesetEntry>;

export interface OccurrenceRow {
  tagName: string;
  htmlCode: string;
  pointer: string;
}

export interface RuleDetailsData {
  /** Translation key of the rule sentence; null for an unknown rule. */
  messageKey: string | null;
  verdict: AssertionEvidenceItem['verdict'] | undefined;
  occurrences: number;
  rows: OccurrenceRow[];
}

/** The route may carry either the test name or the reference of a rule. */
function findRule(id: string): [string, RulesetEntry] | undefined {
  const entries = Object.entries(rules);
  return (
    entries.find(([, rule]) => rule?.test === id) ??
    entries.find(([, rule]) => rule?.ref === id)
  );
}

function getTagName(htmlCode: string): string {
  return htmlCode.slice(1).split(/[ >]/, 1)[0] ?? '';
}

export function getRuleDetails(
  ruleId: string | undefined,
  assertionEvidence: AssertionEvidence | undefined,
): RuleDetailsData {
  const [ruleKey, rule] = (ruleId && findRule(ruleId)) || [];
  const testName = rule?.test ?? ruleId;
  const evidence = (testName && assertionEvidence?.[testName]) || [];

  const rows = evidence.flatMap((item) =>
    item.elements.map(({ htmlCode, pointer }) => ({
      tagName: getTagName(htmlCode),
      htmlCode,
      pointer,
    })),
  );
  const plurality = rows.length === 1 ? 's' : 'p';

  return {
    messageKey: ruleKey ? `TESTS_RESULTS.${ruleKey}.${plurality}` : null,
    verdict: evidence[0]?.verdict,
    occurrences: rows.length,
    rows,
  };
}
