import { z } from 'zod';

export const getResumeByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export const deleteResumeByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export type GetResumeByIdInput = z.infer<typeof getResumeByIdSchema>;
export type DeleteResumeByIdInput = z.infer<typeof deleteResumeByIdSchema>;

