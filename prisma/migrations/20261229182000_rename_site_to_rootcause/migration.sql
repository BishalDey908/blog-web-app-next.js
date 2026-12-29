-- Update default SiteSetting branding to Rootcause if untouched from initial seed
ALTER TABLE "SiteSetting" ALTER COLUMN "siteName" SET DEFAULT 'Rootcause';
ALTER TABLE "SiteSetting" ALTER COLUMN "contactEmail" SET DEFAULT 'editorial@rootcause.local';

UPDATE "SiteSetting"
SET
  "siteName" = 'Rootcause',
  "contactEmail" = 'editorial@rootcause.local',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'default'
  AND ("siteName" = 'ZeroTrace' OR "contactEmail" = 'editorial@zerotrace.local');
