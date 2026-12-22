import { z } from 'zod';

export const commentCreateSchema = z.object({
  postId: z.string().min(5).max(64),
  parentId: z.string().min(5).max(64).optional().nullable(),
  authorName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  authorEmail: z.string().trim().email('Valid email required').max(160).optional().or(z.literal('')),
  content: z.string().trim().min(5, 'Comment must be at least 5 characters').max(2500),
});

export const bookmarkToggleSchema = z.object({
  postId: z.string().min(5).max(64),
});

export const contentReportSchema = z.object({
  postId: z.string().min(5).max(64).optional(),
  commentId: z.string().min(5).max(64).optional(),
  reason: z.enum(['INACCURATE_TECHNICAL_INFO', 'OUTDATED_EXPLOIT', 'SPAM_ABUSE', 'COPYRIGHT', 'OTHER']),
  details: z.string().trim().max(1500).optional().default(''),
  reporterEmail: z.string().trim().email().max(160).optional().or(z.literal('')),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(160),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
});
