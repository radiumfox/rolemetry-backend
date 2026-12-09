import type { HttpStatusError, MappedError } from './types.js';
import { isPgDatabaseError } from '@/lib/db/errors/guards.js';
import { mapPgDatabaseError } from '@/lib/db/errors/mapper.js';
import {FILE_ERROR_CODES, FALLBACK_ERROR, HTTP_STATUS_CODES} from '@/lib/errors/constants.js';
import { HttpError } from '@/lib/errors/httpError.js';
import multer from 'multer';

const readStatus = (error: object): unknown => {
  if ('status' in error) {
    return error.status;
  }

  if ('statusCode' in error) {
    return error.statusCode;
  }

  return undefined;
};

const isHttpStatusError = (error: unknown): error is HttpStatusError => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const status = readStatus(error);

  return (
    typeof status === 'number' &&
    status >= 400 &&
    status <= 599 &&
    'message' in error &&
    typeof error.message === 'string'
  );
};

const mapFileError = (error: multer.MulterError): MappedError => {
  const status = error.code === FILE_ERROR_CODES.LIMIT_FILE_SIZE ? 413 : 400;

  return { status, code: error.code, message: error.message };
};

const mapOwnHttpError = (error: HttpError): MappedError => {
  return { status: error.status, code: error.code, message: error.message };
};

const mapForeignStatusError = (error: HttpStatusError): MappedError => {
  if (error.status >= 500) {
    return FALLBACK_ERROR;
  }

  return {
    status: error.status,
    code: HTTP_STATUS_CODES[error.status] ?? `HTTP_${error.status}`,
    message: error.message,
  };
};

export const mapError = (error: unknown): MappedError => {
  if (isPgDatabaseError(error)) {
    return mapPgDatabaseError(error);
  }

  if (error instanceof multer.MulterError) {
    return mapFileError(error);
  }

  if (error instanceof HttpError) {
    return mapOwnHttpError(error);
  }

  if (isHttpStatusError(error)) {
    return mapForeignStatusError(error);
  }

  return FALLBACK_ERROR;
};