import { PDFParse } from 'pdf-parse';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { MAX_EXTRACTED_TEXT_CHARS } from '../config.js';
import { TextExtractionError } from '../errors.js';
import { normalizeText } from '../normalizeText/normalizeText.js';
import type { PdfExtractionJob, PdfExtractionResult } from './types.js';

export const extractPdfText = async (data: Uint8Array): Promise<string> => {
  const parser = new PDFParse({ data });

  try {
    return (await parser.getText({ pageJoiner: '' })).text;
  } finally {
    await parser.destroy();
  }
};

export const handlePdfJob = async (job: PdfExtractionJob): Promise<PdfExtractionResult> => {
  try {
    const text = normalizeText(await extractPdfText(job.buffer));

    if (text.length > MAX_EXTRACTED_TEXT_CHARS) {
      return {
        status: 'failure',
        code: FILE_ERROR_CODES.TEXT_TOO_LARGE,
        message: `Extracted text exceeds the ${MAX_EXTRACTED_TEXT_CHARS} character limit.`,
      };
    }

    return { status: 'success', text };
  } catch (cause) {
    if (cause instanceof TextExtractionError) {
      return { status: 'failure', code: cause.code, message: cause.message };
    }

    return {
      status: 'failure',
      code: FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED,
      message: 'Could not extract text from the uploaded file.',
    };
  }
};

const isPdfExtractionJob = (value: unknown): value is PdfExtractionJob => {
  if (typeof value !== 'object' || value === null || !('buffer' in value)) {
    return false;
  }

  return value.buffer instanceof Uint8Array;
};

const registerJobListener = (): void => {
  process.on('message', (message: unknown) => {
    if (!isPdfExtractionJob(message)) {
      process.send?.({
        status: 'failure',
        code: FILE_ERROR_CODES.INVALID_FILE_CONTENT,
        message: 'Received an invalid extraction job.',
      });
      return;
    }

    handlePdfJob(message)
      .then(result => process.send?.(result))
      .catch(() => process.exit(1));
  });

  process.on('disconnect', () => process.exit(0));
};

if (process.env.PDF_EXTRACTION_WORKER === '1' && typeof process.send === 'function') {
  registerJobListener();
}