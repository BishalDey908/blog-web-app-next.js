import fs from 'node:fs';
import path from 'node:path';

/**
 * Persists static app configuration keys into .env.production during CI/Amplify builds.
 * Leaves DATABASE_URL to the platform's live runtime binding so short-lived DB tokens stay fresh.
 * Never logs or exposes variable values.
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

const cwd = process.cwd();

function readEnvFile(filePath) {
  const map = new Map();
  if (!fs.existsSync(filePath)) return map;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i > 0) {
      let v = t.slice(i + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      map.set(t.slice(0, i).trim(), v);
    }
  }
  return map;
}

const fromDotEnv = readEnvFile(path.join(cwd, '.env'));
const prodPath = path.join(cwd, '.env.production');
const existingProd = readEnvFile(prodPath);

for (const key of RUNTIME_KEYS) {
  const val = process.env[key] || fromDotEnv.get(key);
  if (val && !existingProd.has(key)) {
    existingProd.set(key, val);
  }
}

if (existingProd.size > 0) {
  const lines = Array.from(existingProd.entries()).map(([k, v]) => `${k}=${JSON.stringify(v)}`);
  fs.writeFileSync(prodPath, lines.join('\n') + '\n');
  console.log(`Synced ${existingProd.size} environment keys to .env.production`);
} else {
  console.log('No static runtime keys to write to .env.production');
}

