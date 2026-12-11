import path from 'node:path';
import { TextExtractionError } from '@/modules/resume/errors.js';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { normalizeText } from './normalizeText.js';
import { extractors } from './extractors.js';
import { MAX_EXTRACTED_TEXT_CHARS } from './config.js';
import type { ExtractedResumeText, UploadedFile } from './types.js';

export const extractDocumentText = async (file: UploadedFile): Promise<ExtractedResumeText> => {
  const extension = path.extname(file.originalname).toLowerCase();
  const extractor = extractors[extension];

  if (!extractor) {
    throw new TextExtractionError(FILE_ERROR_CODES.UNSUPPORTED_FILE_TYPE, `Unsupported file type: ${extension}`);
  }

  if (!extractor.hasValidSignature(file.buffer)) {
    throw new TextExtractionError(FILE_ERROR_CODES.INVALID_FILE_CONTENT, 'File content does not match its extension.');
  }

  let raw: string;

  try {
    raw = await extractor.extract(file.buffer);
  } catch (cause) {
    throw new TextExtractionError(FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED, 'Could not extract text from the uploaded file.', { cause });
  }

  const text = normalizeText(raw);

  if (text.length > MAX_EXTRACTED_TEXT_CHARS) {
    throw new TextExtractionError(
      FILE_ERROR_CODES.TEXT_TOO_LARGE,
      `Extracted text exceeds the ${MAX_EXTRACTED_TEXT_CHARS} character limit.`
    );
  }

  return {
    fileName: path.basename(file.originalname).slice(0, 255),
    text,
  };
};