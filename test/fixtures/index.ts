import { fileURLToPath } from 'node:url';

export const MINIMAL_RESUME_DOCX_PATH = fileURLToPath(new URL('./minimal-resume.docx', import.meta.url));

export const OVERSIZED_DECLARED_SIZE_DOCX_PATH = fileURLToPath(
  new URL('./oversized-declared-size.docx', import.meta.url)
);

export const SAMPLE_RESUME_PDF_PATH = fileURLToPath(new URL('./sample-resume.pdf', import.meta.url));
