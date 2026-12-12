import { beforeEach, describe, expect, test, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import { MINIMAL_RESUME_DOCX_PATH, OVERSIZED_DECLARED_SIZE_DOCX_PATH } from '@test/fixtures/index.js';
import { extractDocumentText } from './extractText.js';
import { TextExtractionError } from './errors.js';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { MAX_EXTRACTED_TEXT_CHARS } from './config.js';
import type { UploadedFile } from './types.js';

const { runPdfExtraction, mammothExtractRawText } = vi.hoisted(() => ({
  runPdfExtraction: vi.fn<(buffer: Buffer) => Promise<string>>(),
  mammothExtractRawText: vi.fn<typeof import('mammoth')['extractRawText']>(),
}));

vi.mock(import('./pdfExtraction/runPdfExtraction.js'), () => ({ runPdfExtraction }));

vi.mock('mammoth', () => ({
  default: { extractRawText: mammothExtractRawText },
}));

const createFile = (originalname: string, buffer: Buffer): UploadedFile => ({
  originalname,
  buffer,
});

const pdfBuffer = Buffer.from('%PDF-1.7\n');
const docxBuffer = await readFile(MINIMAL_RESUME_DOCX_PATH);
const oversizedDocxBuffer = await readFile(OVERSIZED_DECLARED_SIZE_DOCX_PATH);
const malformedDocxBuffer = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

describe('extractResumeText', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Extracts text from .pdf file', async () => {
    runPdfExtraction.mockResolvedValue('\uFEFF  Jane Doe\r\nSenior Developer\rSame  \t\n');

    const result = await extractDocumentText(createFile('resume.pdf', pdfBuffer));

    expect(runPdfExtraction).toHaveBeenCalledOnce();
    expect(runPdfExtraction).toHaveBeenCalledWith(pdfBuffer);
    expect(result).toEqual({
      fileName: 'resume.pdf',
      text: 'Jane Doe\nSenior Developer\nSame',
    });
  });

  test('Extracts text from a .docx file', async () => {
    const { default: actualMammoth } = await vi.importActual<{ default: typeof import('mammoth') }>('mammoth');
    mammothExtractRawText.mockImplementationOnce(input => actualMammoth.extractRawText(input));

    const result = await extractDocumentText(createFile('minimal-resume.docx', docxBuffer));

    expect(result).toEqual({
      fileName: 'minimal-resume.docx',
      text: 'Jane Doe\n\nSenior Developer',
    });
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_TOO_LARGE} if extracted text exceeds the limit`, async () => {
    const longText = 'a'.repeat(MAX_EXTRACTED_TEXT_CHARS + 1);

    await expect(extractDocumentText(createFile('resume.txt', Buffer.from(longText)))).rejects.toMatchObject({
      name: 'TextExtractionError',
      code: FILE_ERROR_CODES.TEXT_TOO_LARGE,
    });
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_TOO_LARGE} if the .docx archive expands beyond the limit`, async () => {
    await expect(extractDocumentText(createFile('resume.docx', oversizedDocxBuffer))).rejects.toMatchObject({
      name: 'TextExtractionError',
      code: FILE_ERROR_CODES.TEXT_TOO_LARGE,
    });

    expect(mammothExtractRawText).not.toHaveBeenCalled();
  });

  test(`Throws ${FILE_ERROR_CODES.INVALID_FILE_CONTENT} if the .docx archive is malformed`, async () => {
    await expect(extractDocumentText(createFile('resume.docx', malformedDocxBuffer))).rejects.toMatchObject({
      name: 'TextExtractionError',
      code: FILE_ERROR_CODES.INVALID_FILE_CONTENT,
    });

    expect(mammothExtractRawText).not.toHaveBeenCalled();
  });

  test(`Throws ${FILE_ERROR_CODES.UNSUPPORTED_FILE_TYPE} error if extension is not correct`, async () => {
    await expect(extractDocumentText(createFile('resume.doc', docxBuffer))).rejects.toMatchObject({
      name: 'TextExtractionError',
      code: FILE_ERROR_CODES.UNSUPPORTED_FILE_TYPE,
      message: 'Unsupported file type: .doc',
    });
  });

  test(`Throws ${FILE_ERROR_CODES.INVALID_FILE_CONTENT} if file content doesn't match its extension`, async () => {
    await expect(extractDocumentText(createFile('resume.pdf', Buffer.from('not a pdf')))).rejects.toMatchObject({
      name: 'TextExtractionError',
      code: FILE_ERROR_CODES.INVALID_FILE_CONTENT,
    });

    expect(runPdfExtraction).not.toHaveBeenCalled();
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} if extraction fails`, async () => {
    const cause = new Error('Parser exploded');
    runPdfExtraction.mockRejectedValue(cause);

    const error = await extractDocumentText(createFile('resume.pdf', pdfBuffer)).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(TextExtractionError);
    expect(error).toMatchObject({
      code: FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED,
      message: 'Could not extract text from the uploaded file.',
      cause,
    });
  });
});
