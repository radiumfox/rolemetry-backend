/**
 * @openapi
 * components:
 *   schemas:
 *     Analysis:
 *       type: object
 *       required:
 *         - id
 *         - resume_id
 *         - job_posting_id
 *         - score
 *         - breakdown
 *         - suggestions
 *         - created_at
 *       properties:
 *         id:
 *           type: integer
 *           format: int32
 *           readOnly: true
 *           example: 7
 *         resume_id:
 *           type: integer
 *           format: int32
 *           example: 2
 *         job_posting_id:
 *           type: integer
 *           format: int32
 *           example: 41
 *         score:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *           example: 100
 *         breakdown:
 *           type: object
 *           additionalProperties: true
 *         suggestions:
 *           type: array
 *           items:
 *             type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: '2020-01-01T04:15:00Z'
 *     CreateAnalysisRequest:
 *       allOf:
 *         - $ref: '#/components/schemas/Analysis'
 *     DeleteAnalysisResponse:
 *       type: object
 *       required:
 *         - deleted
 *       properties:
 *         deleted:
 *           type: boolean
 *     ErrorResponse:
 *       type: object
 *       required:
 *         - status
 *         - code
 *         - message
 *       properties:
 *         status:
 *           type: integer
 *         code:
 *           type: string
 *         message:
 *           type: string
 *     ValidationErrorResponse:
 *       type: object
 *       required:
 *         - error
 *         - details
 *       properties:
 *         error:
 *           type: string
 *           example: Validation failed
 *         details:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               path:
 *                 type: array
 *                 items: {}
 *               message:
 *                 type: string
 *   parameters:
 *     AnalysisId:
 *       name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: integer
 *         format: int32
 *   responses:
 *     ValidationError:
 *       description: Request validation failed
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ValidationErrorResponse'
 *     ApiError:
 *       description: The request could not be completed
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ErrorResponse'
 */
