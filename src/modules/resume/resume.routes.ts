import express from 'express';
import { validateParams } from '@/lib/validation/validateParams.js';
import { deleteResumeByIdSchema, getResumeByIdSchema } from '@/modules/resume/resume.schemas.js';
import { getResumes, getResumeById, createResume, deleteResumeById } from '@/modules/resume/resume.controllers.js';
import {fileUploadService} from '@/modules/resume/fileUploadService/fileUploadService.js';

export const resumeRouter = express.Router();

/**
 * @openapi
 * /api/v1/resumes:
 *   get:
 *     tags:
 *       - Resumes
 *     summary: List resumes
 *     operationId: getResumes
 *     responses:
 *       '200':
 *         description: Resumes returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Resume'
 *       default:
 *         $ref: '#/components/responses/ApiError'
 */
resumeRouter.get('/', getResumes);

/**
 * @openapi
 * '/api/v1/resumes/{id}':
 *   get:
 *     tags:
 *       - Resumes
 *     summary: Get a resume by id
 *     operationId: getResumeById
 *     parameters:
 *       - $ref: '#/components/parameters/ResumeId'
 *     responses:
 *       '200':
 *         description: Resume returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Resume'
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       default:
 *         $ref: '#/components/responses/ApiError'
 */
resumeRouter.get('/:id', validateParams(getResumeByIdSchema), getResumeById);

/**
 * @openapi
 * /api/v1/resumes:
 *   post:
 *     tags:
 *       - Resumes
 *     summary: Create a resume
 *     operationId: createResume
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UploadResumeRequest'
 *     responses:
 *       '201':
 *         description: Resume created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Resume'
 *       '400':
 *         $ref: '#/components/responses/ResumeUploadRejected'
 *       '413':
 *         $ref: '#/components/responses/ResumeFileTooLarge'
 *       default:
 *         $ref: '#/components/responses/ApiError'
 */
resumeRouter.post('/', fileUploadService.single('file'), createResume);

/**
 * @openapi
 * '/api/v1/resumes/{id}':
 *   delete:
 *     tags:
 *       - Resumes
 *     summary: Delete a resume by id
 *     operationId: deleteResumeById
 *     parameters:
 *       - $ref: '#/components/parameters/ResumeId'
 *     responses:
 *       '200':
 *         description: Resume deletion result
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeleteResumeResponse'
 *       '400':
 *         $ref: '#/components/responses/ValidationError'
 *       default:
 *         $ref: '#/components/responses/ApiError'
 */
resumeRouter.delete('/:id', validateParams(deleteResumeByIdSchema), deleteResumeById);
