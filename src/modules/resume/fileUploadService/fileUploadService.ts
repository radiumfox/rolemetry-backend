import multer from 'multer';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const fileUploadService = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
    fields: 0,
    parts: 1,
  },
});
