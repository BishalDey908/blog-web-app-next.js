import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(6, 'Password is required').max(200),
});

export const postUpsertSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  subtitle: z.string().trim().max(300).optional().nullable(),
  excerpt: z.string().trim().max(500).optional().nullable(),
  contentJson: z.any().optional().nullable(),
  contentHtml: z.string().min(1, 'Article content is required'),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'RESEARCH']).default('INTERMEDIATE'),
  scheduledFor: z.string().datetime().optional().nullable().or(z.literal('')),
  isFeatured: z.boolean().default(false),
  isPinnedTrending: z.boolean().default(false),
  allowComments: z.boolean().default(true),
  categoryId: z.string().min(5, 'Category is required'),
  authorId: z.string().min(5, 'Author is required'),
  featuredImageId: z.string().optional().nullable().or(z.literal('')),
  tagNames: z.array(z.string().trim().min(1).max(60)).default([]),
  seo: z
    .object({
      seoTitle: z.string().trim().max(120).optional().nullable(),
      metaDescription: z.string().trim().max(320).optional().nullable(),
      focusKeyword: z.string().trim().max(100).optional().nullable(),
      secondaryKeywords: z.array(z.string().trim().max(80)).default([]),
      canonicalUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
      ogTitle: z.string().trim().max(120).optional().nullable(),
      ogDescription: z.string().trim().max(320).optional().nullable(),
      ogImageUrl: z.string().trim().optional().nullable(),
      twitterTitle: z.string().trim().max(120).optional().nullable(),
      twitterDescription: z.string().trim().max(320).optional().nullable(),
      twitterCard: z.enum(['summary', 'summary_large_image']).default('summary_large_image'),
      noIndex: z.boolean().default(false),
      noFollow: z.boolean().default(false),
      schemaType: z.enum(['Article', 'TechArticle', 'NewsArticle', 'HowTo']).default('TechArticle'),
    })
    .optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(400).optional().nullable(),
  icon: z.string().trim().max(50).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isVisible: z.boolean().default(true),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDesc: z.string().trim().max(260).optional().nullable(),
});

export const authorProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  headline: z.string().trim().max(160).optional().nullable(),
  bio: z.string().trim().max(1500).optional().nullable(),
  twitterHandle: z.string().trim().max(60).optional().nullable(),
  githubHandle: z.string().trim().max(60).optional().nullable(),
  linkedinUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  websiteUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  expertise: z.array(z.string().trim().max(50)).default([]),
  isFeatured: z.boolean().default(false),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  password: z.string().min(10, 'Password must be at least 10 characters').max(200),
  roleId: z.string().min(5),
  isActive: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(4).max(200),
  description: z.string().trim().min(10).max(500),
  contactEmail: z.string().trim().email().max(160),
  adsenseClientId: z.string().trim().max(80).optional().nullable(),
  gaMeasurementId: z.string().trim().max(80).optional().nullable(),
  analyticsRetentionDays: z.coerce.number().int().min(7).max(3650).default(180),
  commentsRequireApproval: z.boolean().default(true),
  robotsExtraRules: z.string().max(4000).optional().nullable(),
  socialLinksJson: z
    .object({
      github: z.string().trim().optional(),
      x: z.string().trim().optional(),
      linkedin: z.string().trim().optional(),
    })
    .optional(),
});
