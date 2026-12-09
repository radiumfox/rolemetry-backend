import request from 'supertest';
import { describe, expect, test } from 'vitest';
import { vi } from 'vitest';
import { FILE_ERROR_CODES } from '@/lib/errors/constants.js';
import { MAX_UPLOAD_BYTES } from '@/modules/resume/fileUploadService/upload.js';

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
  test('Can successfully upload and parse a text document', async () => {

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
});