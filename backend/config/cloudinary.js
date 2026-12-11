import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export async function saveUploadedImage(file) {
  if (!file) {
    throw new Error('No file provided');
  }

  if (isCloudinaryConfigured()) {
    const base64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'abixo/products',
      resource_type: 'image',
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  const ext = path.extname(file.originalname) || '.jpg';
  const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const targetPath = path.join(uploadsDir, safeName);
  fs.writeFileSync(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
    provider: 'local',
  };
}
