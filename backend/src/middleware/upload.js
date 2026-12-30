import multer from 'multer';
import { HttpError } from '../utils/errors.js';
export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4 } }).single('image');
export function imageExtension(file) {
  if (!file) return null;
  const b = file.buffer;
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && file.mimetype === 'image/png') return 'png';
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255 && file.mimetype === 'image/jpeg') return 'jpg';
  if (b.length >= 12 && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP' && file.mimetype === 'image/webp') return 'webp';
  throw new HttpError(400, 'Upload a PNG, JPEG or WebP image.');
}