import {mapError} from '@/lib/errors/mapper.js';
import {getQueries} from '@/lib/db/queries.js';
import {type Request, type Response} from 'express';
import {RESUME_ALLOWED_FIELDS, RESUMES_TABLE_NAME} from './config.js';
import {DeleteResumeByIdInput, GetResumeByIdInput} from '@/modules/resume/resume.schemas.js';
import {HttpError} from '@/lib/errors/httpError.js';
import {FILE_ERROR_CODES} from '@/lib/errors/constants.js';
import {extractDocumentText} from '@/modules/resume/extractTextService/extractText.js';

const {
  getAll,
  getSingleById,
  addSingle,
  deleteSingleById
} = getQueries(RESUMES_TABLE_NAME);

export const getResumes = function (req: Request, res: Response) {
  getAll((error, result) => {
    if (error) {
      const { status, code, message } = mapError(error);

      res.status(status).json({ status, code, message });
    } else {
      res.status(200).json(result);
    }
  });
};

export const getResumeById = function (req: Request<GetResumeByIdInput>, res: Response) {
  const id = Number(req.params.id);

  getSingleById(id, (error, result) => {
    if (error) {
      const { status, code, message } = mapError(error);

      res.status(status).json({ status, code, message });
    } else {
      res.status(200).json(result);
    }
  });
};

export const createResume = async function (req: Request, res: Response) {
  if (!req.file) {
    throw new HttpError(400, FILE_ERROR_CODES.MISSING_FILE, 'A file is required.');
  }

  const { fileName, text } = await extractDocumentText(req.file);

  addSingle(
    RESUME_ALLOWED_FIELDS,
    [fileName, text],
    (error, result) => {
      if (error) {
        const { status, code, message } = mapError(error);

        return res.status(status).json({ status, code, message });
      }

      res.status(201).json(result);
    }
  );
};


export const deleteResumeById = function (req: Request<DeleteResumeByIdInput>, res: Response) {
  const id = Number(req.params.id);

  deleteSingleById(id, (error, deleted) => {
    if (error) {
      const { status, code, message } = mapError(error);

      return res.status(status).json({ status, code, message });
    }

    res.status(200).json({ deleted });
  });
};