import { z } from 'zod';

export const createJobPostingSchema = z.object({
  title: z.string(),
  description: z.string(),
  created_at: z.iso.datetime(),
});

export const getJobPostingByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export const deleteJobPostingByIdSchema = z.object({
  id: z.string().regex(/^\d+$/)
});

export type CreateJobPostingInput = z.infer<typeof createJobPostingSchema>;
export type GetJobPostingByIdInput = z.infer<typeof getJobPostingByIdSchema>;
export type DeleteJobPostingByIdInput = z.infer<typeof deleteJobPostingByIdSchema>;
