import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Validates uploaded image buffers using magic-byte signatures to block
 * disguised scripts, SVG XSS payloads, or arbitrary binaries.
 */
export function validateImageBuffer(buffer, mimeType) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Empty file upload.');
  }
  if (buffer.length > MAX_FILE_BYTES) {
    throw new Error('File exceeds maximum allowed size of 10 MB.');
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedMimes.includes(mimeType)) {
    throw new Error('Unsupported image format. Allowed: JPEG, PNG, WebP, AVIF.');
  }

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  const isAvif = buffer.subarray(4, 8).toString('ascii') === 'ftyp';

  if (!isJpeg && !isPng && !isWebp && !isAvif) {
    throw new Error('File signature does not match a valid JPEG, PNG, WebP, or AVIF image.');
  }
}

async function uploadBufferToCloudinary(buffer, publicId) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  const folder = process.env.CLOUDINARY_FOLDER || 'zerotrace';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        format: 'webp',
        overwrite: true,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}

/**
 * Automatically strips EXIF metadata, resizes oversized dimensions,
 * converts to WebP + AVIF variants, and uploads to Cloudinary or local /public/uploads.
 */
export async function optimizeAndStoreImage({ buffer, originalName }) {
  const id = crypto.randomBytes(8).toString('hex');
  const safeBase = (originalName || 'asset')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .slice(0, 40);
  const baseKey = `${safeBase || 'img'}-${id}`;

  // Strip metadata, auto-rotate, cap max width at 1600px, encode WebP
  const mainPipeline = sharp(buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true });

  const [mainWebp, mainMeta] = await Promise.all([
    mainPipeline.clone().webp({ quality: 84 }).toBuffer(),
    mainPipeline.clone().webp({ quality: 84 }).metadata(),
  ]);

  if (isCloudinaryConfigured()) {
    const uploaded = await uploadBufferToCloudinary(mainWebp, baseKey);
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const pid = uploaded.public_id;

    return {
      fileName: `${baseKey}.webp`,
      publicId: pid,
      url: uploaded.url,
      secureUrl: uploaded.secure_url,
      storageProvider: 'CLOUDINARY',
      mimeType: 'image/webp',
      format: 'webp',
      width: uploaded.width || mainMeta.width || null,
      height: uploaded.height || mainMeta.height || null,
      bytes: uploaded.bytes || mainWebp.length,
      variantsJson: {
        thumbnail: `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,w_400,h_240,f_auto,q_auto/${pid}`,
        medium: `https://res.cloudinary.com/${cloudName}/image/upload/c_limit,w_800,f_auto,q_auto/${pid}`,
        large: `https://res.cloudinary.com/${cloudName}/image/upload/c_limit,w_1600,f_auto,q_auto/${pid}`,
        avif: `https://res.cloudinary.com/${cloudName}/image/upload/f_avif,q_auto/${pid}`,
      },
    };
  }

  // Local Sharp-optimized storage fallback (/public/uploads)
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const [thumbWebp, mediumWebp, mainAvif] = await Promise.all([
    sharp(buffer).rotate().resize({ width: 400, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
    sharp(buffer).rotate().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
    mainPipeline.clone().avif({ quality: 65 }).toBuffer(),
  ]);

  const mainFile = `${baseKey}.webp`;
  const thumbFile = `${baseKey}-thumb.webp`;
  const medFile = `${baseKey}-med.webp`;
  const avifFile = `${baseKey}.avif`;

  await Promise.all([
    fs.writeFile(path.join(uploadDir, mainFile), mainWebp),
    fs.writeFile(path.join(uploadDir, thumbFile), thumbWebp),
    fs.writeFile(path.join(uploadDir, medFile), mediumWebp),
    fs.writeFile(path.join(uploadDir, avifFile), mainAvif),
  ]);

  const info = await sharp(mainWebp).metadata();

  return {
    fileName: mainFile,
    publicId: baseKey,
    url: `/uploads/${mainFile}`,
    secureUrl: `/uploads/${mainFile}`,
    storageProvider: 'LOCAL',
    mimeType: 'image/webp',
    format: 'webp',
    width: info.width || null,
    height: info.height || null,
    bytes: mainWebp.length,
    variantsJson: {
      thumbnail: `/uploads/${thumbFile}`,
      medium: `/uploads/${medFile}`,
      large: `/uploads/${mainFile}`,
      avif: `/uploads/${avifFile}`,
    },
  };
}

export async function deleteStoredAsset(asset) {
  if (!asset) return;

  if (asset.storageProvider === 'CLOUDINARY' && asset.publicId && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    await cloudinary.uploader.destroy(asset.publicId).catch(() => {});
    return;
  }

  if (asset.storageProvider === 'LOCAL') {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    const pathsToDelete = [
      asset.url,
      asset.variantsJson?.thumbnail,
      asset.variantsJson?.medium,
      asset.variantsJson?.avif,
    ].filter(Boolean);

    for (const rel of pathsToDelete) {
      const fileName = path.basename(rel);
      await fs.unlink(path.join(uploadDir, fileName)).catch(() => {});
    }
  }
}
