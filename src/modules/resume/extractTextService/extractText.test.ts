import { beforeEach, describe, expect, test, vi } from 'vitest';
import { extractDocumentText } from '@/modules/resume/extractTextService/extractText.js';
import { TextExtractionError } from '@/modules/resume/errors.js';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { MAX_ARCHIVE_UNCOMPRESSED_BYTES, MAX_EXTRACTED_TEXT_CHARS } from '@/modules/resume/extractTextService/config.js';
import type { UploadedFile } from '@/modules/resume/extractTextService/types.js';

const { pdfGetText, pdfDestroy, mammothExtractRawText } = vi.hoisted(() => ({
  pdfGetText: vi.fn<() => Promise<{ text: string }>>(),
  pdfDestroy: vi.fn<() => Promise<void>>(),
  mammothExtractRawText: vi.fn<(input: { buffer: Buffer }) => Promise<{ value: string; messages: string[] }>>(),
}));

vi.mock('pdf-parse', () => ({
  PDFParse: class {
    getText = pdfGetText;
    destroy = pdfDestroy;
  },
}));

vi.mock('mammoth', () => ({
  default: { extractRawText: mammothExtractRawText },
}));

const createFile = (originalname: string, buffer: Buffer): UploadedFile => ({
  originalname,
  buffer,
});

const createDocxBuffer = (declaredSize: number): Buffer => {
  const name = Buffer.from('word/document.xml');

  const localHeader = Buffer.alloc(30);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt32LE(declaredSize, 18);
  localHeader.writeUInt32LE(declaredSize, 22);
  localHeader.writeUInt16LE(name.length, 26);

  const centralHeader = Buffer.alloc(46);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(20, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt32LE(declaredSize, 20);
  centralHeader.writeUInt32LE(declaredSize, 24);
  centralHeader.writeUInt16LE(name.length, 28);
  centralHeader.writeUInt32LE(localHeader.length + name.length, 42);

  const endOfCentralDirectory = Buffer.alloc(22);
  endOfCentralDirectory.writeUInt32LE(0x06054b50, 0);
  endOfCentralDirectory.writeUInt16LE(1, 8);
  endOfCentralDirectory.writeUInt16LE(1, 10);
  endOfCentralDirectory.writeUInt32LE(centralHeader.length + name.length, 12);
  endOfCentralDirectory.writeUInt32LE(localHeader.length + name.length, 16);

  return Buffer.concat([localHeader, name, centralHeader, name, endOfCentralDirectory]);
};

const pdfBuffer = Buffer.from('%PDF-1.7\n');
const docxBuffer = createDocxBuffer(256);
const malformedDocxBuffer = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

describe('extractResumeText', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Extracts text from .pdf file', async () => {
    pdfGetText.mockResolvedValue({ text: '\uFEFF  Jane Doe\r\nSenior Developer\rSame  \t\n' });

    const result = await extractDocumentText(createFile('resume.pdf', pdfBuffer));

    expect(pdfGetText).toHaveBeenCalledOnce();
    expect(pdfDestroy).toHaveBeenCalledOnce();
    expect(result).toEqual({
      fileName: 'resume.pdf',
      text: 'Jane Doe\nSenior Developer\nSame',
    });
  });

  test('Extracts text from .docx file', async () => {
    mammothExtractRawText.mockResolvedValue({
      value: '\uFEFF  Jane Doe\r\nSenior Developer\rSame  \t\n',
      messages: [],
    });

    const result = await extractDocumentText(createFile('resume.docx', docxBuffer));

    expect(mammothExtractRawText).toHaveBeenCalledOnce();
    expect(mammothExtractRawText).toHaveBeenCalledWith({ buffer: docxBuffer });
    expect(result).toEqual({
      fileName: 'resume.docx',
      text: 'Jane Doe\nSenior Developer\nSame',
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
    const oversizedBuffer = createDocxBuffer(MAX_ARCHIVE_UNCOMPRESSED_BYTES + 1);

    await expect(extractDocumentText(createFile('resume.docx', oversizedBuffer))).rejects.toMatchObject({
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

    expect(pdfGetText).not.toHaveBeenCalled();
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} if extraction fails`, async () => {
    const cause = new Error('Parser exploded');
    pdfGetText.mockRejectedValue(cause);

    const error = await extractDocumentText(createFile('resume.pdf', pdfBuffer)).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(TextExtractionError);
    expect(error).toMatchObject({
      code: FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED,
      message: 'Could not extract text from the uploaded file.',
      cause,
    });
    expect(pdfDestroy).toHaveBeenCalledOnce();
  });
});
