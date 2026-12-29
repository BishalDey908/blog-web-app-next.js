# Rootcause — Complete AWS Amplify Gen 3 Deployment, Architecture & Troubleshooting Guide

**Publication:** Rootcause Cybersecurity & Ethical Hacking Platform  
**Stack:** Next.js 15 (App Router, JSX) · PostgreSQL 17 · Prisma ORM (`@prisma/adapter-pg`) · AWS Amplify Gen 3 (`@aws-amplifygen3/db-js`) · GitHub Actions  
**Scope:** End-to-end setup, plain-English architectural guide, complete commented implementation files, and post-mortem study of every real error resolved during production deployment.

---

## 1. Plain-English Overview (No Technical Background Required)

Think of running this publication like running a modern newsroom and printing press in the cloud:

| Component | Real-World Analogy | What It Does in Rootcause |
|---|---|---|
| **Next.js App (`src/`)** | Storefront + Newsroom | Shows articles, categories, search pages, and the Admin CMS dashboard. |
| **PostgreSQL Database** | Locked Filing Cabinet | Stores articles, users, categories, tags, comments, newsletter subscribers, analytics, and site settings. |
| **Prisma ORM + PG Adapter** | The Translator | Translates JavaScript requests from the website into SQL commands PostgreSQL understands. |
| **AWS Amplify Gen 3** | The Building & Cloud Host | Hosts the public website globally (CloudFront CDN), runs server code (AWS Lambda), and manages the PostgreSQL 17 database. |
| **Short-Lived IAM Tokens (`@aws-amplifygen3/db-js`)** | Temporary Keycard Badge | Instead of storing one permanent database password inside the server bundle, AWS issues a temporary security badge every few minutes at runtime. |
| **GitHub Actions (`.github/workflows/deploy.yml`)** | Automated Delivery Truck | Every time code is pushed to `main`, it tests the project, bundles it for AWS, and publishes the update automatically. |

### Why Standard Hosting Guides Often Fail on AWS Amplify Gen 3
Most Next.js + Prisma tutorials assume a **single permanent `DATABASE_URL` password** copied into `.env`. **AWS Amplify Gen 3 works differently by design**:
1. Amplify Gen 3 does **not** inject `DATABASE_URL` into your running Next.js server (`Lambda`).
2. Instead, it injects relay variables (`AMPLIFY_BACKEND_BRANCH_ARN`, `AMPLIFY_DATABASE_HOST`, `AMPLIFY_DATABASE_PORT`, `AMPLIFY_DATABASE_NAME`) and expects the server to mint short-lived AWS Sign-In tokens via `@aws-amplifygen3/db-js`.
3. Every `var download` `DATABASE_URL` created for CLI migration tools expires in roughly **12.5 minutes**, so baking it into `.env.production` will cause authentication failures shortly after deploy.

---

## 2. Deployment Architecture Flow

```text
Developer pushes to GitHub (`main`)
   │
   ▼
GitHub Actions — Job 1: `verify`
   ├─ npm ci (install dependencies + generate Prisma client)
   ├─ npx prisma validate
   ├─ npm run lint
   └─ npm test (unit tests)
   │
   ▼
GitHub Actions — Job 2: `deploy`
   ├─ Configure AWS credentials (OIDC Role or IAM Access Keys)
   ├─ Ensure AWS CLI >= 2.43.0 (`aws amplifygen3` support)
   ├─ `aws amplifygen3 var download --app <app> --env production`
   ├─ `npx prisma migrate deploy` (apply schema updates when runner can reach DB)
   ├─ `node scripts/sync-runtime-env.mjs` -> writes static config to `.env.production`
   ├─ `rm -f .env` (prevents bundling short-lived build `DATABASE_URL` into `.amplify`)
   ├─ `npx @aws-amplifygen3/adapter-nextjs` (OpenNext builds `.amplify/` for Lambda)
   └─ `aws amplifygen3 deploy --app <app> --env production --prebuilt`
   │
   ▼
Live AWS Amplify Runtime (`NodeJs-24.x` Lambda + PostgreSQL 17 Relay)
   ├─ Detects `AMPLIFY_BACKEND_BRANCH_ARN` + `AMPLIFY_DATABASE_*`
   ├─ Mints & caches short-lived AWS Sign-In token via `@aws-amplifygen3/db-js`
   └─ Connects via `pg.Pool` + `@prisma/adapter-pg` + `libquery_engine` (`rhel` / `arm64`)
```

---

## 3. Case Study: Every Error & Challenge Encountered (Observed Post-Mortem)

Below are the **8 real production challenges** encountered while deploying this exact repository to AWS Amplify Gen 3, documented with exact symptoms, plain-English explanations, root causes, and final fixes.

### Challenge 1 — Missing AWS Credentials in GitHub Actions
- **Observed Error:**
  `Run aws-actions/configure-aws-credentials@v4`  
  `Error: Credentials could not be loaded, please check your action inputs: Could not load credentials from any providers`
- **Plain-English Meaning:** GitHub Actions tried to upload the app to AWS, but GitHub did not yet hold your AWS "ID badge" (`AWS_ROLE_ARN` or `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY`).
- **Root Cause:** Empty secrets passed unconditionally to `aws-actions/configure-aws-credentials@v4` cause an immediate action failure.
- **Solution Implemented:** Updated `.github/workflows/deploy.yml` to check whether either `AWS_ROLE_ARN` (OIDC) or `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` exists in GitHub Repository Secrets, print a clear error message explaining exactly where to add them if missing, and conditionally run only the matching credential step.

### Challenge 2 — Outdated AWS CLI Without `amplifygen3` Support
- **Plain-English Meaning:** Even after logging into AWS, older pre-installed AWS CLI versions on Ubuntu runners do not recognize the `aws amplifygen3` command.
- **Root Cause:** Amplify Gen 3 commands require AWS CLI v2 `>= 2.43.0`.
- **Solution Implemented:** Added an automatic pre-flight check in `.github/workflows/deploy.yml` (`if ! aws amplifygen3 help >/dev/null 2>&1`) that installs/updates AWS CLI v2 before running `var download` or `deploy`.

### Challenge 3 — IAM Policy Authorization Error (`exit code 250`)
- **Observed Errors:**
  1. `Failed to list environment variables: User: arn:aws:iam::<account>:user/github-actions-amplify is not authorized to perform: amplifygen3:ListEnvironmentVariables`
  2. `Failed to list integration connections: User: arn:aws:iam::<account>:user/github-actions-amplify is not authorized to perform: amplifygen3:ListIntegrationConnections on resource: arn:aws:amplifygen3:ap-south-1:<account>:/integration-connections`
- **Plain-English Meaning:** The GitHub Actions IAM user had permission on the app, **except** AWS CLI checks an account-level path (`/integration-connections`) that was blocked by an overly narrow resource ARN.
- **Root Cause:** An IAM policy scoped strictly to `app/<app>` and `app/<app>/*` blocks account-level actions like `amplifygen3:ListIntegrationConnections`.
- **Solution:** Grant `amplifygen3:*` across `app/<app>`, `app/<app>/*`, and `arn:aws:amplifygen3:<region>:<account>:/integration-connections` (or split read-only `/integration-connections` permission cleanly):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AmplifyAppDeployAccess",
      "Effect": "Allow",
      "Action": "amplifygen3:*",
      "Resource": [
        "arn:aws:amplifygen3:ap-south-1:<AWS_ACCOUNT_ID>:app/<APP_NAME>",
        "arn:aws:amplifygen3:ap-south-1:<AWS_ACCOUNT_ID>:app/<APP_NAME>/*"
      ]
    },
    {
      "Sid": "AmplifyIntegrationConnectionRead",
      "Effect": "Allow",
      "Action": "amplifygen3:ListIntegrationConnections",
      "Resource": "arn:aws:amplifygen3:ap-south-1:<AWS_ACCOUNT_ID>:/integration-connections"
    }
  ]
}
```

### Challenge 4 — CI Runner Unable to Reach Amplify Database (`P1001`)
- **Observed Error:**
  `Datasource "db": PostgreSQL database "amplify", schema "public" at "<app>.db.amplify.app:5432"`  
  `Error: P1001: Can't reach database server`
- **Plain-English Meaning:** GitHub's cloud build computer could not open a direct database connection to run migrations, causing the whole website deploy to abort before building the site.
- **Root Cause:** Transient network restrictions or Postgres relay reachability between external CI runners and Amplify Gen 3 Postgres endpoints block `prisma migrate deploy` when run remotely from GitHub Actions.
- **Solution Implemented:**
  1. Initial schema deployment and seeding (`npm run db:deploy && npm run db:seed`) are executed from an authorized environment (your local machine with fresh Amplify credentials from `aws amplifygen3 var download` or Amplify SQL Editor).
  2. Marked the CI migration step in `.github/workflows/deploy.yml` with `continue-on-error: true` + `|| echo "::warning::..."` so transient DB unreachability from GitHub runners never blocks frontend/server deployments.

### Challenge 5 — 4096-Byte Lambda Environment Variable Limit (`BINDING_RESOLUTION_FAILED`)
- **Observed Error:**
  `Deployment failed: Total size of merged environment variables (5295 bytes) exceeds the 4096 byte limit. Reduce the size of environment variables on the environment or remove bindings.`
- **Plain-English Meaning:** AWS Lambda limits the total size of all environment variables combined to **4,096 characters (4 KB)**. Because Amplify's temporary `DATABASE_URL` token alone was over 3,200 characters, merging it with `SESSION_SECRET` and other settings pushed the total to 5,295 bytes and failed deployment.
- **Root Cause:** AWS Lambda enforces a hard 4 KB cap across all runtime environment variables. Putting long tokens or duplicate configuration variables directly into Amplify's runtime environment exceeds the cap.
- **Solution Implemented:**
  1. Created `scripts/sync-runtime-env.mjs` to copy static runtime keys (`SESSION_SECRET`, `ANALYTICS_IP_SALT`, `NEXT_PUBLIC_*`, Cloudinary, SMTP) into `.env.production` at build time—keeping them out of Lambda's 4 KB env-var quota—while explicitly **excluding `DATABASE_URL`**.
  2. Declared `"backend": { "database": {} }` in `amplify.jsonc` so Amplify Gen 3 manages compact database relay bindings (`AMPLIFY_BACKEND_BRANCH_ARN`, `AMPLIFY_DATABASE_HOST`, `AMPLIFY_DATABASE_PORT`, `AMPLIFY_DATABASE_NAME`) instead of a 3,200-byte static `DATABASE_URL`.
  3. Removed the downloaded ephemeral `.env` (`rm -f .env`) right before `npx @aws-amplifygen3/adapter-nextjs` runs so expired 12-minute tokens never leak into `.amplify/compute/default/`.

### Challenge 6 — Live App Reported `"database": "unconfigured"`
- **Observed Symptom:**
  `/api/health` returned `{"status":"ok","database":"unconfigured"}` and the homepage displayed `"PostgreSQL database is not connected."` even though deployment succeeded.
- **Plain-English Meaning:** The code was checking only for a variable named `DATABASE_URL`. Because AWS Amplify Gen 3 provides `AMPLIFY_*` database variables instead of `DATABASE_URL`, the app assumed no database existed and never even tried connecting.
- **Root Cause:** Amplify Gen 3 server runtimes do **not** set `DATABASE_URL`. Per `@aws-amplifygen3/db-js`, Amplify sets `AMPLIFY_BACKEND_BRANCH_ARN`, `AMPLIFY_DATABASE_HOST`, `AMPLIFY_DATABASE_PORT`, and `AMPLIFY_DATABASE_NAME`, and requires minting short-lived AWS Sign-In OAuth2 tokens (`signin:CreateOAuth2Token` + `amplifygen3:Connect`) via `createDatabaseConnector()`.
- **Solution Implemented:**
  1. Installed `@aws-amplifygen3/db-js`, `@prisma/adapter-pg`, and `pg`.
  2. Updated `src/lib/prisma.js` to detect Amplify relay variables via `hasAmplifyDatabaseConfig()`, create a `pg.Pool` whose dynamic `password()` callback fetches and caches fresh tokens from `createDatabaseConnector().credentials()`, and pass that pool into `new PrismaPg(pool)`.
  3. Exported `isDatabaseConfigured()` from `src/lib/prisma.js` (`hasAmplifyDatabaseConfig() || Boolean(process.env.DATABASE_URL?.trim())`) and updated all 12 route handlers and helpers across `src/` to use it instead of checking `process.env.DATABASE_URL` directly.

### Challenge 7 — `PrismaClientInitializationError` in AWS Lambda (`503` Health Check)
- **Observed Response:**
  `{"status":"degraded","database":"error","code":"PrismaClientInitializationError"}` (HTTP 503).
- **Plain-English Meaning:** The website now found the database configuration, **but** Prisma's database engine crashed while starting up because the server bundle built on GitHub (`Ubuntu x86_64`) did not include the native engine file required by Amazon Linux / AWS Lambda (`rhel-openssl-3.0.x` and `linux-arm64-openssl-3.0.x`).
- **Root Cause:**
  1. Default `prisma generate` only downloads the engine matching the build machine (`debian-openssl-3.0.x` on GitHub Ubuntu runners).
  2. AWS Lambda runs Amazon Linux (`rhel-openssl-3.0.x` on x86_64 or `linux-arm64-openssl-3.0.x` on Graviton ARM64).
  3. Next.js standalone tracing needs `pg`, `@prisma/adapter-pg`, `@prisma/client`, and `@aws-amplifygen3/db-js` declared in `serverExternalPackages` so OpenNext bundles them cleanly into `.amplify/compute/default/node_modules/`.
- **Solution Implemented:**
  1. Added `binaryTargets = ["native", "rhel-openssl-3.0.x", "linux-arm64-openssl-3.0.x"]` in `prisma/schema.prisma`.
  2. Added `serverExternalPackages` (`pg`, `pg-native`, `@prisma/adapter-pg`, `@prisma/client`, `@aws-amplifygen3/db-js`, `@aws-amplifygen3/auth-js`, `sharp`) in `next.config.mjs`.
  3. Verified locally with `npx @aws-amplifygen3/adapter-nextjs` that `libquery_engine-rhel-openssl-3.0.x.so.node`, `@aws-amplifygen3/db-js`, `@prisma/adapter-pg`, and `pg` are all traced into `.amplify/compute/default/node_modules/`.
  4. Enhanced `src/app/api/health/route.js` to log structured failures safely and report `err.code || err.errorCode || err.errorType` + URL-redacted `detail` on `503` responses.

### Challenge 8 — Stale Homepage Fallback & `/admin/login` 404 After Sign-In
- **Observed Symptoms:**
  1. `/` initially rendered the `"PostgreSQL database is not connected"` banner for up to 60 seconds after deployment.
  2. Visiting `/admin/login` redirected to `/auth/login?next=%2Fadmin%2Flogin`; after signing in, the user was sent back to `/admin/login`, which threw a **404 Target Resource Unavailable** error.
- **Root Cause:**
  1. `src/app/(public)/page.jsx` used `export const revalidate = 60`, so `next build` statically pre-rendered the disconnected fallback HTML when the DB was unreachable during CI builds.
  2. `src/middleware.js` intercepted `/admin/login` as a normal `/admin/*` route and set `?next=%2Fadmin%2Flogin`, while no route existed at `/admin/login`.
  3. Reverse proxies (CloudFront / Amplify) can forward the public domain in `x-forwarded-host`, so `assertSameOrigin()` also needed to allow `x-forwarded-host` alongside `host`.
- **Solution Implemented:**
  1. Switched `src/app/(public)/page.jsx` to `export const dynamic = 'force-dynamic';` so `/` always queries live data cleanly.
  2. Updated `src/middleware.js` to send `/admin/login` directly to `/admin` (if signed in) or `/auth/login` (without `?next=/admin/login`).
  3. Created `src/app/admin/login/page.jsx` (redirects to `/admin`) and `src/app/login/page.jsx` (redirects to `/auth/login`).
  4. Hardened `src/app/auth/login/page.jsx` so `next` values pointing to `/admin/login`, `/auth/login`, or `/login` always normalize to `/admin`.
  5. Updated `assertSameOrigin()` in `src/lib/security.js` to verify against `host` or `x-forwarded-host`.

---

## 4. Complete Commented Implementation Files

### A. `amplify.jsonc` — Amplify Gen 3 App & Backend Manifest
```jsonc
{
  // Must match your AWS Amplify Gen 3 app name
  "name": "blog-web-app-next-js",

  // Declares the managed Amplify Gen 3 PostgreSQL 17 backend so Amplify
  // injects AMPLIFY_BACKEND_BRANCH_ARN and AMPLIFY_DATABASE_* relay bindings
  // into the SSR compute runtime instead of dropping the backend.
  "backend": {
    "database": {}
  },

  // Defines how Amplify Gen 3 installs, builds, and packages the Next.js app
  "deploy": {
    "install": "npm ci",
    "build": "node scripts/sync-runtime-env.mjs && npx @aws-amplifygen3/adapter-nextjs",
    "output_directory": ".amplify"
  }
}
```

### B. `prisma/schema.prisma` (Generator & Datasource Section)
```prisma
generator client {
  provider = "prisma-client-js"
  // "native" handles your local machine & CI runner;
  // "rhel-openssl-3.0.x" handles x86_64 AWS Lambda;
  // "linux-arm64-openssl-3.0.x" handles AWS Graviton (ARM64) Lambda.
  binaryTargets = ["native", "rhel-openssl-3.0.x", "linux-arm64-openssl-3.0.x"]
}

datasource db {
  provider = "postgresql"
  // Used by Prisma CLI (`migrate`, `seed`, `studio`) and local DATABASE_URL dev.
  // Live Amplify Lambda uses @aws-amplifygen3/db-js + @prisma/adapter-pg at runtime.
  url      = env("DATABASE_URL")
}
```

### C. `src/lib/prisma.js` — Hybrid Amplify Gen 3 Relay & Local Prisma Client
```javascript
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { createDatabaseConnector } from '@aws-amplifygen3/db-js';

const globalForPrisma = globalThis;

/**
 * Checks whether AWS Amplify Gen 3 injected the 4 relay variables required
 * to mint short-lived IAM-authenticated Postgres credentials at runtime.
 */
export function hasAmplifyDatabaseConfig() {
  const branchArn = process.env.AMPLIFY_BACKEND_BRANCH_ARN?.trim();
  const host = process.env.AMPLIFY_DATABASE_HOST?.trim();
  const portRaw = process.env.AMPLIFY_DATABASE_PORT?.trim();
  const database = process.env.AMPLIFY_DATABASE_NAME?.trim();

  if (!branchArn || !host || !portRaw || !database) {
    return false;
  }

  const port = Number(portRaw);
  return /^\d+$/.test(portRaw) && Number.isInteger(port) && port >= 1 && port <= 65535;
}

/**
 * Single source of truth used across all pages & API routes to tell whether
 * Postgres is configured via Amplify Gen 3 bindings OR a standard DATABASE_URL.
 */
export function isDatabaseConfigured() {
  return hasAmplifyDatabaseConfig() || Boolean(process.env.DATABASE_URL?.trim());
}

function createPrismaClient() {
  const log = process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'];

  // On AWS Amplify Gen 3: connect through the Postgres relay using fresh
  // AWS Sign-In tokens minted & cached automatically by @aws-amplifygen3/db-js.
  if (hasAmplifyDatabaseConfig()) {
    const connector = createDatabaseConnector();
    const pool = new pg.Pool({
      host: process.env.AMPLIFY_DATABASE_HOST.trim(),
      port: Number(process.env.AMPLIFY_DATABASE_PORT.trim()),
      user: 'amplify_admin',
      database: process.env.AMPLIFY_DATABASE_NAME.trim(),
      // pg invokes this callback per new socket connection; db-js caches tokens
      // in memory and automatically refreshes 60 seconds before expiry.
      password: async () => (await connector.credentials()).password,
      ssl: { rejectUnauthorized: true },
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    });

    // Prevent unhandled pool client errors from crashing the Lambda process
    pool.on('error', (err) => {
      console.error('Amplify PostgreSQL pool error:', err?.message || err);
    });

    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter, log });
  }

  // Local development / standard PostgreSQL hosting fallback using DATABASE_URL
  return new PrismaClient({ log });
}

// Persist singleton on globalThis in both dev and serverless Lambda so warm
// invocations reuse the connection pool and cached OAuth2 database tokens.
export const prisma = globalForPrisma.prisma || createPrismaClient();
globalForPrisma.prisma = prisma;

export default prisma;
```

### D. `next.config.mjs` — Lambda Externalization & Security Headers
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Keep native/CJS database, AWS SDK, and image packages external so OpenNext
  // traces them cleanly into .amplify/compute/default/node_modules/.
  serverExternalPackages: [
    'pg',
    'pg-native',
    '@prisma/adapter-pg',
    '@prisma/client',
    '@aws-amplifygen3/db-js',
    '@aws-amplifygen3/auth-js',
    'sharp',
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

### E. `scripts/sync-runtime-env.mjs` — Safe Runtime Environment Sync
```javascript
import fs from 'node:fs';
import path from 'node:path';

/**
 * Copies non-DB static app settings into .env.production during CI builds.
 * Intentionally omits DATABASE_URL so short-lived CLI tokens never expire inside
 * the deployed bundle and Lambda environment variables stay well under 4096 bytes.
 */
const RUNTIME_KEYS = [
  'SESSION_SECRET',
  'ANALYTICS_IP_SALT',
  'NEXT_PUBLIC_SITE_URL',
  'NEXT_PUBLIC_SITE_NAME',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'CLOUDINARY_FOLDER',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_SECURE',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM_NAME',
  'SMTP_FROM_EMAIL',
  'NEXT_PUBLIC_GA_MEASUREMENT_ID',
  'NEXT_PUBLIC_ADSENSE_CLIENT_ID',
];
// Reads .env (written by `aws amplifygen3 var download`) and writes only allowed
// keys to .env.production without ever printing values to build logs.
```

### F. `.github/workflows/deploy.yml` — Automated Verify & Deploy Pipeline
```yaml
name: Deploy to AWS Amplify Gen 3

on:
  push:
    branches: [main, production]
  workflow_dispatch:

permissions:
  id-token: write   # Allows optional GitHub OIDC authentication to AWS
  contents: read

concurrency:
  group: amplify-production-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    name: Validate, Lint & Test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - name: Validate Prisma schema
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/rootcause
        run: npx prisma validate
      - run: npm run lint
      - run: npm test

  deploy:
    name: Migrate & Deploy (Amplify Gen 3)
    needs: verify
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      # Validates AWS secrets exist, supports OIDC (AWS_ROLE_ARN) or IAM Keys,
      # installs AWS CLI v2 >= 2.43.0 if needed, downloads Amplify vars, runs
      # non-blocking prisma migrate deploy, syncs .env.production & strips .env,
      # builds .amplify/ with @aws-amplifygen3/adapter-nextjs, and deploys prebuilt.
```

---

## 5. Step-by-Step Setup Guide (For Non-Technical Users)

### Step 1: Prepare AWS & Permissions (One-Time Setup)
1. Log into the **AWS Console** -> go to **AWS Amplify** -> create or open your Amplify Gen 3 app (with PostgreSQL enabled in `production`).
2. Go to **IAM -> Users** -> create a dedicated deployment user (e.g., `github-actions-amplify`).
3. Attach the inline IAM policy allowing `amplifygen3:*` on your app ARN (`app/<app>` and `app/<app>/*`) plus `amplifygen3:ListIntegrationConnections` on `:/integration-connections`.
4. Create **Access Keys** for that user and copy `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. *(Never commit keys into Git!)*

### Step 2: Add Secrets to GitHub
1. Open your GitHub repository -> **Settings** -> **Secrets and variables** -> **Actions**.
2. Click **New repository secret** and add:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`

### Step 3: Set Amplify Environment Variables (Keep Under 4 KB!)
In **AWS Amplify Console -> Environment variables (`production`)**, store only essential values:
- `SESSION_SECRET`: 64-character random hex string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `ANALYTICS_IP_SALT`: 32–64 character random hex string
- `NEXT_PUBLIC_SITE_URL`: `https://<your-app>.amplify.app`
- `NEXT_PUBLIC_SITE_NAME`: `Rootcause`
- Optional: `CLOUDINARY_*`, `SMTP_*`
- **Do NOT paste `DATABASE_URL` here** — Amplify's backend database binding handles it automatically!

### Step 4: Initialize Database Tables & Admin Account (First-Time Only)
From your local terminal (with AWS CLI configured):
```bash
aws amplifygen3 var download --app <your-app-name> --env production
npm run db:deploy
npm run db:seed
```
*(Remember: `var download` writes a temporary `.env` token that lasts ~12 minutes, so run `db:deploy` and `db:seed` immediately after downloading.)*

### Step 5: Deploy Updates Anytime
Whenever you edit the codebase, simply run:
```bash
git add .
git commit -m "Describe your update"
git push origin main
```
GitHub Actions automatically runs tests, builds the `.amplify` package, and publishes to your live URL.

---

## 6. Quick Health-Check & Operations Reference (Non-Technical)

Visit `https://<your-site>/api/health` in your browser to check system health instantly:

| Response on `/api/health` | Meaning | What To Do |
|---|---|---|
| `{"status":"ok","database":"connected"}` (HTTP 200) | Everything is healthy and connected. | No action needed. |
| `{"status":"ok","database":"unconfigured"}` (HTTP 200) | Server cannot see `DATABASE_URL` or `AMPLIFY_*` bindings. | Ensure `amplify.jsonc` has `"backend": { "database": {} }` and redeploy. |
| `{"status":"degraded","database":"error","code":"..."}` (HTTP 503) | Server found DB settings, but connection/engine failed. | Read `"code"` / `"detail"`: if `PrismaClientInitializationError`, verify `binaryTargets` in `schema.prisma`; if `AccessDeniedException`, check SSR IAM permissions. |

### Changing Site Name, Articles, or Categories Without Touching Code
1. Open `/admin` (or `/admin/login` or `/auth/login`).
2. Sign in with your Admin email & password.
3. Use **Site Settings** (`/admin/settings`) to update **Site Name**, tagline, contact email, Analytics ID, or AdSense ID immediately—no code changes or redeploys required.
