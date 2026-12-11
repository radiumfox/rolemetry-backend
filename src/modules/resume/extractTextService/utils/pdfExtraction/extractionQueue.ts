import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { HttpError } from '@/lib/errors/httpError.js';

type QueuedTask = <T>(task: () => Promise<T>) => Promise<T>;

export const createExtractionQueue = (maxConcurrent: number, maxQueued: number): QueuedTask => {
  const waiting: Array<() => void> = [];
  let active = 0;

  const acquire = async (): Promise<void> => {
    if (active < maxConcurrent) {
      active += 1;
      return;
    }

    if (waiting.length >= maxQueued) {
      throw new HttpError(
        503,
        FILE_ERROR_CODES.EXTRACTION_BUSY,
        'Too many files are being processed. Please retry shortly.'
      );
    }

    await new Promise<void>(resolve => {
      waiting.push(resolve);
    });
  };

  const release = (): void => {
    const next = waiting.shift();

    if (next) {
      next();
      return;
    }

    active -= 1;
  };

  return async <T>(task: () => Promise<T>): Promise<T> => {
    await acquire();

    try {
      return await task();
    } finally {
      release();
    }
  };
};
