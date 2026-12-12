import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { extractDocumentText } from '@/modules/resume/extractTextService/extractText.js';

for (const file of process.argv.slice(2)) {
  const buffer = await readFile(file);

  try {
    const { text } = await extractDocumentText({ originalname: basename(file), buffer });
    console.log(`=== ${file} (${text.length} chars) ===\n${text.slice(0, 1000)}\n`);
  } catch (error) {
    console.error(file, error);
  }
}