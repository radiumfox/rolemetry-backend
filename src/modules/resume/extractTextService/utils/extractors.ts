import mammoth from 'mammoth';
import { getUncompressedZipSize } from './uncompressedZipSize/getUncompressedZipSize.js';
import {runPdfExtraction} from './pdfExtraction/runPdfExtraction.js';

interface Extractor {
    hasValidSignature: (buffer: Buffer) => boolean;
    getDeclaredSize?: (buffer: Buffer) => number | null | Promise<number | null>;
    extract: (buffer: Buffer) => Promise<string>;
}

export const extractors: Readonly<Record<string, Extractor>> = {
  '.txt': {
    hasValidSignature: () => true,
    extract: async buffer => buffer.toString('utf8'),
  },
  '.docx': {
    hasValidSignature: buffer => buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])),
    getDeclaredSize: getUncompressedZipSize,
    extract: async buffer => (await mammoth.extractRawText({ buffer })).value,
  },
  '.pdf': {
    hasValidSignature: buffer => buffer.subarray(0, 5).toString('latin1') === '%PDF-',
    extract: runPdfExtraction
  },
};