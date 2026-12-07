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
 *           example: cv.pdf
 *         extracted_text:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: '2020-01-01T04:15:00Z'
 *     CreateResumeRequest:
 *       allOf:
 *         - $ref: '#/components/schemas/Resume'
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
 */
