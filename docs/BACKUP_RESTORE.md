# PostgreSQL Backup, Restore & Migration Runbook

## 1. Creating a Full Database Backup
Use `pg_dump` in custom compressed format (`-Fc`) so tables, constraints, and indexes restore cleanly:

```bash
pg_dump "$DATABASE_URL" -Fc --no-owner --no-acl -f "backup-$(date +%Y%m%d-%H%M%S).dump"
```

For plain SQL archives:
```bash
pg_dump "$DATABASE_URL" --no-owner --no-acl > "backup-$(date +%Y%m%d-%H%M%S).sql"
```

## 2. Restoring from a Backup
To restore into a fresh target database:

```bash
pg_restore --clean --if-exists --no-owner --no-acl -d "$TARGET_DATABASE_URL" backup-YYYYMMDD-HHMMSS.dump
```

Or from plain SQL:
```bash
psql "$TARGET_DATABASE_URL" < backup-YYYYMMDD-HHMMSS.sql
```

## 3. Schema Migrations (Zero-Downtime Practice)
1. Always take a `pg_dump` snapshot prior to applying production migrations.
2. Review generated SQL in `prisma/migrations/` before deploying.
3. Apply migrations cleanly in CI/CD via:
   ```bash
   npx prisma migrate deploy
   ```

## 4. Media Backup
- **Cloudinary**: Enable automated origin/folder backups in Cloudinary settings.
- **Local Sharp Storage**: Back up `public/uploads/` alongside your database dump so `MediaAsset.url` paths remain intact.
