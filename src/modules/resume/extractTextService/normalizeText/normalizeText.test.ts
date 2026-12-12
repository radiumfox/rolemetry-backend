import { expect, test, describe } from 'vitest';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { normalizeText } from './normalizeText.js';
import { TextExtractionError } from '../errors.js';

const raw = '\uFEFF  Jane Doe\r\nSenior Developer\rSame  \t\n';
const rawEmpty = '\uFEFF \r\n\t \r';

describe('normalizeText', () => {
  test('Normalizes input', () => {
    expect(normalizeText(raw)).toBe('Jane Doe\nSenior Developer\nSame');
  });

  test(`Throws ${FILE_ERROR_CODES.TEXT_EXTRACTION_FAILED} error if input is empty`, () => {
    expect(() => normalizeText(rawEmpty)).toThrow(TextExtractionError);
  });
});
