# ZeroTrace — Ethical Hacking & Cybersecurity Publication Platform

A production-ready full-stack cybersecurity blog, technical publication, and Content Management System built with **Next.js (App Router, JSX)**, **PostgreSQL + Prisma ORM**, **Tailwind CSS**, **GSAP + Motion**, **Tiptap**, **Sharp + Cloudinary**, and **Nodemailer (SMTP)**.

## Key Capabilities
- **Public Publication**: Editorial homepage, category/tag/author archives, global search, dark/light mode, reading progress bar, auto-generated Table of Contents, syntax-highlighted copyable code blocks, bookmarks, moderated nested comments, and content reporting.
- **Admin CMS & RBAC**: Cookie-backed PostgreSQL sessions, role-based permissions (`admin`, `editor`, `author`, `moderator`), Tiptap rich-text editor (tables, code blocks, video embeds, sanitized custom HTML), draft/preview/schedule/duplicate workflows, and immutable audit logs.
- **Advanced & Technical SEO**: Per-article SEO inspector (live SERP preview, technical validations vs editorial recommendations, Flesch readability, internal linking suggestions), dynamic `sitemap.xml`, `robots.txt`, `rss.xml`, JSON-LD (`Organization`, `WebSite`, `TechArticle`, `BreadcrumbList`, `Person`), 301/302 redirect manager, and broken link scanner.
- **Image Optimization**: Magic-byte validation, EXIF metadata stripping, resizing, and automatic WebP/AVIF variant generation via Sharp + Cloudinary (with local `/public/uploads` fallback).
- **Privacy-First Analytics**: Opt-in first-party telemetry (DNT-aware, salted IP hashes, engagement duration, device/browser/referrer breakdowns, CSV export, and retention pruning).
- **Monetization & Newsletter**: CLS-safe ad placement manager (AdSense or sanitized custom snippets) and SMTP newsletter system with double opt-in, unsubscribe tokens, CSV export, and campaign dispatch.

## Quick Start
```bash
cp .env.example .env
# Fill in DATABASE_URL and SESSION_SECRET in .env

npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Sign in to the Admin Console at `/auth/login` using the credentials configured in `.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — ESLint check
- `npm test` — Run unit tests (`node --test`)
- `npm run db:migrate` — Apply Prisma migrations in dev
- `npm run db:seed` — Seed roles, permissions, 14 cybersecurity categories, and starter content

## Documentation
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Backup & Restore Runbook](docs/BACKUP_RESTORE.md)
# blog-web-app-next.js
