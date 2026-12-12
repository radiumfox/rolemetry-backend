import { readFile } from 'node:fs/promises';
import { describe, expect, test } from 'vitest';
import { SAMPLE_RESUME_PDF_PATH } from '@test/fixtures/index.js';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { TextExtractionError } from '../errors.js';
import { runPdfExtraction } from './runPdfExtraction.js';

describe('runPdfExtraction', () => {
  test('Extracts text from a real PDF in a child process', async () => {
    const buffer = await readFile(SAMPLE_RESUME_PDF_PATH);

    await expect(runPdfExtraction(buffer)).resolves.toBe('Hello Rolemetry');
  }, 20_000);

  test(`Rejects with ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} if the PDF cannot be parsed`, async () => {
    const error = await runPdfExtraction(Buffer.from('%PDF-1.7\nnot really a pdf')).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(TextExtractionError);
    expect(error).toMatchObject({
      code: FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED,
      message: 'Could not extract text from the uploaded file.',
    });
  }, 20_000);
});
