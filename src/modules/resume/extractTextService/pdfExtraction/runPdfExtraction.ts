import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import {
  MAX_CONCURRENT_PDF_EXTRACTIONS,
  MAX_QUEUED_PDF_EXTRACTIONS,
  PDF_EXTRACTION_TIMEOUT_MS,
  PDF_WORKER_MAX_HEAP_MB
} from './config.js';
import { TextExtractionError } from '../errors.js';
import { createExtractionQueue } from './extractionQueue.js';
import type { PdfExtractionJob, PdfExtractionResult } from './types.js';

const isTypeScriptSource = import.meta.url.endsWith('.ts');

const getWorkerPath = () => {
  const workerFile = isTypeScriptSource ? './pdfExtraction.worker.ts' : './pdfExtraction.worker.js';
  return fileURLToPath(new URL(workerFile, import.meta.url));
};

const execArgv = [`--max-old-space-size=${PDF_WORKER_MAX_HEAP_MB}`].concat(
  isTypeScriptSource ? ['--import', 'tsx'] : []
);

const queue = createExtractionQueue(MAX_CONCURRENT_PDF_EXTRACTIONS, MAX_QUEUED_PDF_EXTRACTIONS);

const isPdfExtractionResult = (value: unknown): value is PdfExtractionResult => {
  if (typeof value !== 'object' || value === null || !('status' in value)) {
    return false;
  }

  if (value.status === 'success') {
    return 'text' in value && typeof value.text === 'string';
  }

  if (value.status === 'failure') {
    return 'code' in value && typeof value.code === 'string' && 'message' in value && typeof value.message === 'string';
  }

  return false;
};

const extractInChild = (buffer: Buffer): Promise<string> =>
  new Promise((resolve, reject) => {
    const child = fork(getWorkerPath(), [], {
      env: { ...process.env, PDF_EXTRACTION_WORKER: '1' },
      execArgv,
      serialization: 'advanced',
      stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    });

    let settled = false;

    const timer = setTimeout(() => {
      console.error('PDF extraction worker timed out.');
      fail(FILE_ERROR_CODES.TEXT_EXTRACTION_TIMEOUT, 'Text extraction timed out.');
    }, PDF_EXTRACTION_TIMEOUT_MS);

    const finish = (complete: () => void): void => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);
      child.kill('SIGKILL');
      complete();
    };

    const fail = (code: string, message: string): void => {
      finish(() => reject(new TextExtractionError(code, message)));
    };

    child.on('message', (message: unknown) => {
      if (!isPdfExtractionResult(message)) {
        fail(FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED, 'Could not extract text from the uploaded file.');
        return;
      }

      if (message.status === 'failure') {
        fail(message.code, message.message);
        return;
      }

      finish(() => resolve(message.text));
    });

    child.on('error', error => {
      console.error('PDF extraction worker failed:', error);
      fail(FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED, 'Could not extract text from the uploaded file.');
    });

    child.on('exit', (code, signal) => {
      if (settled) {
        return;
      }

      console.error(`PDF extraction worker exited unexpectedly (code: ${code}, signal: ${signal}).`);
      fail(FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED, 'Could not extract text from the uploaded file.');
    });

    const job: PdfExtractionJob = { buffer };
    child.send(job, error => {
      if (error) {
        console.error('Could not hand the file to the PDF extraction worker:', error);
        fail(FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED, 'Could not extract text from the uploaded file.');
      }
    });
  });

export const runPdfExtraction = async (buffer: Buffer): Promise<string> => {
  return queue(() => extractInChild(buffer));
};