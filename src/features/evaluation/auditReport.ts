export interface ElementDetails {
  readonly htmlCode: string;
  readonly pointer: string;
  readonly accessibleName?: string;
}

export interface AssertionEvidenceItem {
  readonly verdict: 'passed' | 'failed' | 'warning';
  readonly description: string;
  readonly resultCode: string;
  readonly elements: readonly ElementDetails[];
  readonly attributes: readonly string[];
}

export interface AssertionEvidence {
  readonly [ruleKey: string]: readonly AssertionEvidenceItem[];
}

export interface EvaluationReportMetadata {
  readonly title: string;
  readonly url: string;
  readonly evaluatedAt: string;
}

export interface EvaluationReportSnapshot {
  readonly html: string;
  readonly sizeInBytes: number;
  readonly hash: string;
}

export interface EvaluationReportTelemetry {
  readonly elementCounters: Record<string, number>;
  readonly roles: Record<string, number>;
  readonly tagCounter: Record<string, number>;
  readonly totalHtmlTags: number;
}

export interface EvaluationReportScoring {
  readonly conform: string;
  readonly totalTests: number;
  readonly score: string;
  readonly rulesOccurrences: Record<string, number>;
  readonly assertionEvidence: AssertionEvidence;
  readonly conformanceResults: Record<string, string>;
}

export interface EvaluationReport {
  readonly metadata: EvaluationReportMetadata;
  readonly snapshot: EvaluationReportSnapshot;
  readonly telemetry: EvaluationReportTelemetry;
  readonly scoring: EvaluationReportScoring;
}

/** Payload of the SSE `completed` event. */
export type AuditReport = EvaluationReport;
