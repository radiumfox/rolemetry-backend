import { z } from 'zod';

export const createAnalysisSchema = z.object({
  resume_id: z.int().positive(),
  job_posting_id: z.int().positive(),
  score: z.int().min(0).max(100),
  breakdown: z.json(),
  suggestions: z.array(z.string()),
  created_at: z.iso.datetime(),
});

export const getAnalysisByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export const deleteAnalysisByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export type CreateAnalysisInput = z.infer<typeof createAnalysisSchema>;
export type GetAnalysisByIdInput = z.infer<typeof getAnalysisByIdSchema>;
export type DeleteAnalysisByIdInput = z.infer<typeof deleteAnalysisByIdSchema>;
