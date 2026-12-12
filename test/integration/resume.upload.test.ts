import request from 'supertest';
import { describe, expect, test } from 'vitest';
import { vi } from 'vitest';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { MAX_UPLOAD_BYTES } from '@/modules/resume/fileUploadService/fileUploadService.js';
import { MAX_EXTRACTED_TEXT_CHARS } from '@/modules/resume/extractTextService/config.js';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/rolemetry_test?schema=public';

vi.mock('@/lib/db/queries.js', () => ({
  getQueries: () => ({
    getAll: (_cb: unknown) => {},
    getSingleById: (_id: unknown, _cb: unknown) => {},
    deleteSingleById: (_id: unknown, _cb: unknown) => {},
    addSingle: (_fields: string[], values: unknown[], cb: (e: unknown, r?: object) => void) =>
      cb(null, { id: 1, file_name: values[0], extracted_text: values[1] }),
  }),
}));

const { app } = await import('@/app.js');

describe('Upload resume file', () => {
  test('Can successfully fileUploadService and parse a text document', async () => {

    const res = await request(app)
      .post('/api/v1/resumes')
      .attach('file', Buffer.from('Jane Doe\nSenior Developer\n'), 'cv.txt');

    expect(res.status).toEqual(201);
    expect(res.body).toEqual({ id: 1, file_name: 'cv.txt', extracted_text: 'Jane Doe\nSenior Developer' });
  });

  test(`Rejects a request without a file with ${FILE_ERROR_CODES.MISSING_FILE}`, async () => {
    const res = await request(app).post('/api/v1/resumes');

    expect(res.status).toEqual(400);
    expect(res.body).toEqual({
      status: 400,
      code: FILE_ERROR_CODES.MISSING_FILE,
      message: 'A file is required.',
    });
  });

  test(`Rejects a file larger than the size limit with ${FILE_ERROR_CODES.LIMIT_FILE_SIZE}`, async () => {
    const res = await request(app)
      .post('/api/v1/resumes')
      .attach('file', Buffer.alloc(MAX_UPLOAD_BYTES + 1), 'cv.txt');

    expect(res.status).toEqual(413);
    expect(res.body).toEqual({
      status: 413,
      code: FILE_ERROR_CODES.LIMIT_FILE_SIZE,
      message: 'File too large',
    });
  });

  test(`Rejects extracted text over ${MAX_EXTRACTED_TEXT_CHARS} characters with ${FILE_ERROR_CODES.TEXT_TOO_LARGE}`, async () => {
    const res = await request(app)
      .post('/api/v1/resumes')
      .attach('file', Buffer.from('a'.repeat(MAX_EXTRACTED_TEXT_CHARS + 1)), 'cv.txt');

    expect(res.status).toEqual(400);
    expect(res.body.code).toEqual(FILE_ERROR_CODES.TEXT_TOO_LARGE);
  });

  test('Rejects extra non-file fields', async () => {
    const res = await request(app)
      .post('/api/v1/resumes')
      .field('file_name', 'cv.txt')
      .attach('file', Buffer.from('Jane Doe\n'), 'cv.txt');

    expect(res.status).toEqual(400);
    expect(res.body.code).toEqual('LIMIT_FIELD_COUNT');
  });
});