import { EvaluationHttpError } from './api/evaluationStream';
import type { ErrorType, EvaluationState, FailedEvent } from './types';

/** The `failed` event the backend emits inside the stream. */
export class EvaluationFailure extends Error {
  readonly failure: FailedEvent;
  constructor(failure: FailedEvent) {
    super(failure.message);
    this.name = 'EvaluationFailure';
    this.failure = failure;
  }
}

export function toErrorType(error: unknown): ErrorType {
  if (error instanceof EvaluationFailure) {
    return error.failure.code === 'EVALUATION_TIMEOUT'
      ? 'timeout'
      : 'evaluation_failed';
  }
  if (error instanceof EvaluationHttpError) {
    switch (error.status) {
      case 400:
        return 'invalid_url';
      case 403:
        return 'forbidden';
      case 413:
        return 'too_large';
      case 429:
        return 'rate_limited';
      default:
        return error.status >= 500 ? 'server' : 'unexpected';
    }
  }
  if (error instanceof SyntaxError) return 'parse';
  // fetch rejects with a TypeError on network, CORS or dropped connections
  if (error instanceof TypeError) return 'network';
  return 'unexpected';
}

export function toFailedState(error: unknown): EvaluationState {
  if (error instanceof EvaluationFailure) {
    return { phase: 'failed', error: error.failure };
  }
  if (error instanceof EvaluationHttpError) {
    return {
      phase: 'failed',
      error: { code: 'HTTP', message: error.message, status: error.status },
    };
  }
  return {
    phase: 'failed',
    error: {
      code: 'NETWORK',
      message: error instanceof Error ? error.message : 'Connection lost',
    },
  };
}
