import { unzip } from 'unzipit';

export const getUncompressedZipSize = async (buffer: Buffer): Promise<number | null> => {
  try {
    const { entries } = await unzip(buffer);
    return Object.values(entries).reduce((total, entry) => total + entry.size, 0);
  } catch {
    return null;
  }
};
