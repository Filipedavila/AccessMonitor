import { describe, expect, it } from 'vitest';
import { EvaluationHttpError } from './api/evaluationStream';
import { EvaluationFailure, toErrorType, toFailedState } from './errors';
import type { FailedEvent } from './types';

const failure = (code: FailedEvent['code']): EvaluationFailure =>
  new EvaluationFailure({ status: 'failed', code, message: 'boom' });

describe('toErrorType', () => {
  it('tells a timeout from other evaluation failures', () => {
    expect(toErrorType(failure('EVALUATION_TIMEOUT'))).toBe('timeout');
    expect(toErrorType(failure('EVALUATION_FAILED'))).toBe('evaluation_failed');
  });

  it.each([
    [400, 'invalid_url'],
    [403, 'forbidden'],
    [413, 'too_large'],
    [429, 'rate_limited'],
    [500, 'server'],
    [503, 'server'],
    [404, 'unexpected'],
  ])('maps HTTP %i to %s', (status, expected) => {
    expect(toErrorType(new EvaluationHttpError('x', status))).toBe(expected);
  });

  it('maps fetch and parsing failures', () => {
    expect(toErrorType(new TypeError('Failed to fetch'))).toBe('network');
    expect(toErrorType(new SyntaxError('bad json'))).toBe('parse');
  });

  it('falls back to unexpected', () => {
    expect(toErrorType('anything')).toBe('unexpected');
  });
});

describe('toFailedState', () => {
  it('keeps the backend failure as it came', () => {
    const error = failure('EVALUATION_ABORTED');

    expect(toFailedState(error)).toEqual({
      phase: 'failed',
      error: error.failure,
    });
  });

  it('keeps the status of an HTTP error', () => {
    expect(toFailedState(new EvaluationHttpError('nope', 429))).toEqual({
      phase: 'failed',
      error: { code: 'HTTP', message: 'nope', status: 429 },
    });
  });

  it('describes anything else as a network problem', () => {
    expect(toFailedState(new Error('offline'))).toEqual({
      phase: 'failed',
      error: { code: 'NETWORK', message: 'offline' },
    });
  });
});
