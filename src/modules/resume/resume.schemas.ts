import { z } from 'zod';

export const createResumeSchema = z.object({
  file_name: z.string(),
  extracted_text: z.string(),
  created_at: z.iso.datetime(),
});

export const getResumeByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export const deleteResumeByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export type CreateResumeInput = z.infer<typeof createResumeSchema>;
export type GetResumeByIdInput = z.infer<typeof getResumeByIdSchema>;
export type DeleteResumeByIdInput = z.infer<typeof deleteResumeByIdSchema>;

