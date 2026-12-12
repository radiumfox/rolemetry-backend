import { expect, test, describe } from 'vitest';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { normalizeText } from './normalizeText.js';
import { TextExtractionError } from '../errors.js';

const raw = '\uFEFF  Jane Doe\r\nSenior Developer\rSame  \t\n';
const rawEmpty = '\uFEFF \r\n\t \r';

const captureError = (input: string): unknown => {
  try {
    normalizeText(input);
  } catch (error) {
    return error;
  }

  return null;
};

describe('normalizeText', () => {
  test('Normalizes input', () => {
    expect(normalizeText(raw)).toBe('Jane Doe\nSenior Developer\nSame');
  });

  test('Keeps inner whitespace and line breaks intact', () => {
    expect(normalizeText('  Jane  Doe\t\r\nSenior\r\n\r\nDeveloper  \t\n')).toBe('Jane  Doe\t\nSenior\n\nDeveloper');
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} error if input is empty`, () => {
    expect(() => normalizeText(rawEmpty)).toThrow(TextExtractionError);
  });

  test(`Reports the ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} code for whitespace-only input`, () => {
    expect(captureError(rawEmpty)).toMatchObject({ code: FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED });
  });
});
