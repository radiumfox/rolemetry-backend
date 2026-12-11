/**
 * @openapi
 * components:
 *   schemas:
 *     Resume:
 *       type: object
 *       required:
 *         - id
 *         - file_name
 *         - extracted_text
 *         - created_at
 *       properties:
 *         id:
 *           type: integer
 *           format: int32
 *           readOnly: true
 *           example: 10
 *         file_name:
 *           type: string
 *           readOnly: true
 *           example: cv.pdf
 *         extracted_text:
 *           type: string
 *           readOnly: true
 *         created_at:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           example: '2020-01-01T04:15:00Z'
 *     UploadResumeRequest:
 *       type: object
 *       required:
 *         - file
 *       properties:
 *         file:
 *           type: string
 *           format: binary
 *           description: CV file in .pdf, .docx or .txt format (max 5 MB).
 *     DeleteResumeResponse:
 *       type: object
 *       required:
 *         - deleted
 *       properties:
 *         deleted:
 *           type: boolean
 *   parameters:
 *     ResumeId:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         format: int32
 *   responses:
 *     ResumeUploadRejected:
 *       description: >-
 *         Upload rejected. `code` is one of MISSING_FILE (no file part named file),
 *         UNSUPPORTED_FILE_TYPE, INVALID_FILE_CONTENT, TEXT_EXTRACTION_FAILED,
 *         TEXT_TOO_LARGE (extracted text exceeds 200000 characters), or a multer
 *         limit code such as LIMIT_FIELD_COUNT, LIMIT_PART_COUNT or LIMIT_UNEXPECTED_FILE.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 *     ResumeFileTooLarge:
 *       description: Uploaded file exceeds the 5 MB limit. `code` is LIMIT_FILE_SIZE.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 */
