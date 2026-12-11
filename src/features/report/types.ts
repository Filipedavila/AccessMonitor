export type Level = 'A' | 'AA' | 'AAA';
export type TestColor = 'ok' | 'err' | 'war';

export interface SuccessCriterion {
  readonly sc: string;
  readonly lvl: string;
  readonly link: string;
}

export interface TestViewItem {
  txt: string;
  tot: number | string;
  ele?: string;
  html_validator?: boolean;
}

export interface TestResult {
  readonly ico: string;
  readonly color: TestColor;
  readonly lvl: Level;
  readonly msg: string;
  readonly ref: string;
  readonly ref_website: string;
  readonly relation: string;
  readonly ref_related_sc: SuccessCriterion[];
  readonly value: number | string;
  readonly prio: number;
  readonly tech_list: TestViewItem;
}

export interface ProcessedDataFull {
  readonly metadata: {
    readonly url: string;
    readonly title: string;
    readonly n_elements: number;
    readonly score: number | string;
    readonly size: string;
    readonly last_update: string;
    readonly count_results: number;
    readonly validator: boolean;
  };
  readonly results: TestResult[];
  readonly infoak: Record<Level, Record<TestColor, number>>;
}

export type TestResultCode = 'G' | 'Y' | 'R';
