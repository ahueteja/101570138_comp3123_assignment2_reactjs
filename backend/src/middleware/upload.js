const multer = require('multer');
const sharp = require('sharp');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const directory = path.join(__dirname, '../../uploads');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 8, fieldSize: 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(Object.assign(new Error('Choose a JPEG, PNG or WebP image'), { status: 400 }));
    }
    callback(null, true);
  },
}).single('profile_picture');
async function storePicture(file) {
  if (!file) return undefined;
  const image = sharp(file.buffer, { limitInputPixels: 25000000, animated: false });
  let metadata;
  try {
    metadata = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format)) throw new Error('Unsupported image');
  } catch {
    throw Object.assign(new Error('File must contain a valid JPEG, PNG or WebP image'), { status: 400 });
  }
  await fs.mkdir(directory, { recursive: true });
  const name = `${randomUUID()}.webp`;
  try {
    // Decode and re-encode: a renamed script is never served as an image.
    const buffer = await image.rotate().resize(600, 600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    await fs.writeFile(path.join(directory, name), buffer, { flag: 'wx' });
  } catch (error) {
    if (error.code) throw error;
    throw Object.assign(new Error('The image could not be processed'), { status: 400 });
  }
  return `/uploads/${name}`;
}
async function removePicture(url) {
  if (!url || !/^\/uploads\/[a-f0-9-]+\.webp$/.test(url)) return;
  await fs.unlink(path.join(directory, path.basename(url))).catch(error => {
    if (error.code !== 'ENOENT') require('../utils/logger')('picture_cleanup_failed');
  });
}
module.exports = { upload, storePicture, removePicture, directory };
