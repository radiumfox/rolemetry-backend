import { readFile } from 'node:fs/promises';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { MINIMAL_RESUME_DOCX_PATH } from '@test/fixtures/index.js';
import { getUncompressedZipSize } from './getUncompressedZipSize.js';

interface ZipEntryStub {
  size: number;
}

const FIXTURE_UNCOMPRESSED_BYTES = 987;

const { unzip } = vi.hoisted(() => ({
  unzip: vi.fn<(source: Buffer) => Promise<{ entries: Record<string, ZipEntryStub> }>>(),
}));

vi.mock('unzipit', () => ({ unzip }));

describe('getUncompressedZipSize', () => {
  beforeEach(() => {
    unzip.mockReset();
  });

  test('Sums the declared uncompressed size of every entry', async () => {
    unzip.mockResolvedValue({
      entries: { 'word/document.xml': { size: 4096 }, 'word/styles.xml': { size: 1024 }, 'word/empty.xml': { size: 0 } },
    });

    await expect(getUncompressedZipSize(Buffer.alloc(0))).resolves.toBe(5120);
  });

  test('Reads the uncompressed size from a real .docx archive', async () => {
    const { unzip: actualUnzip } = await vi.importActual<typeof import('unzipit')>('unzipit');
    unzip.mockImplementation(async source => ({ entries: (await actualUnzip(source)).entries }));

    const buffer = await readFile(MINIMAL_RESUME_DOCX_PATH);

    await expect(getUncompressedZipSize(buffer)).resolves.toBe(FIXTURE_UNCOMPRESSED_BYTES);
  });

  test('Returns 0 for an archive without entries', async () => {
    unzip.mockResolvedValue({ entries: {} });

    await expect(getUncompressedZipSize(Buffer.alloc(0))).resolves.toBe(0);
  });

  test('Returns null when the archive cannot be read', async () => {
    unzip.mockRejectedValue(new Error('invalid zip'));

    await expect(getUncompressedZipSize(Buffer.alloc(0))).resolves.toBeNull();
  });
});