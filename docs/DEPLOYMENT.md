# Deployment Guide — ZeroTrace Cybersecurity Publication

## 1. Prerequisites
- **Node.js**: v20 LTS or v22 LTS (`node -v`)
- **PostgreSQL**: Managed PostgreSQL 15+ (Neon, Supabase, RDS, or self-hosted)
- **Image CDN (Optional)**: Cloudinary account (falls back to local Sharp `/public/uploads` if omitted)
- **SMTP Email (Optional)**: SMTP credentials for newsletter double opt-in & campaigns

## 2. Environment Setup
Copy `.env.example` to `.env` and populate production secrets:

```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" # Use for SESSION_SECRET
```

Key variables:
- `DATABASE_URL`: PostgreSQL connection string with `?sslmode=require` in production.
- `SESSION_SECRET`: 64-character random hex string used to HMAC-hash session cookies.
- `ANALYTICS_IP_SALT`: Random salt used to hash visitor IPs (raw IPs are never stored in analytics).
- `NEXT_PUBLIC_SITE_URL`: Canonical HTTPS origin (used for `sitemap.xml`, `robots.txt`, `rss.xml`, canonical links, and newsletter confirmation links).

## 3. Database Migration & Initial Seed
```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Change `SEED_ADMIN_PASSWORD` before running `db:seed`, or update your admin password immediately after signing in at `/auth/login`.

## 4. Production Build & Start
```bash
npm run build
npm run start
```

For containerized or serverless deployments (Vercel, Railway, Fly.io, Docker):
- Ensure `public/uploads` is mounted as persistent storage if you do **not** configure Cloudinary.
- Set `NODE_ENV=production` so session cookies automatically enforce the `Secure` flag over HTTPS.

## 5. Scheduled Posts
Articles saved with status `SCHEDULED` store `scheduledFor`. When deploying in production, add a cron job or serverless scheduler that promotes posts where `status = 'SCHEDULED'` and `scheduledFor <= NOW()` to `PUBLISHED` (setting `publishedAt = scheduledFor`).
