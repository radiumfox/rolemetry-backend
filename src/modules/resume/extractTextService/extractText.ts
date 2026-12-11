import path from 'node:path';
import { TextExtractionError } from './utils/errors.js';
import { HttpError } from '@/lib/errors/httpError.js';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { normalizeText } from './utils/normalizeText.js';
import { extractors } from './utils/extractors.js';
import { MAX_ARCHIVE_UNCOMPRESSED_BYTES, MAX_EXTRACTED_TEXT_CHARS } from './config.js';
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

  if (extractor.getDeclaredSize) {
    const declaredSize = await extractor.getDeclaredSize(file.buffer);

    if (declaredSize === null) {
      throw new TextExtractionError(FILE_ERROR_CODES.INVALID_FILE_CONTENT, 'File archive is malformed.');
    }

    if (declaredSize > MAX_ARCHIVE_UNCOMPRESSED_BYTES) {
      throw new TextExtractionError(
        FILE_ERROR_CODES.TEXT_TOO_LARGE,
        `Archive expands to more than ${MAX_ARCHIVE_UNCOMPRESSED_BYTES} bytes.`
      );
    }
  }

  let raw: string;

  try {
    raw = await extractor.extract(file.buffer);
  } catch (cause) {
    if (cause instanceof HttpError) {
      throw cause;
    }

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