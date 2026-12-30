import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { imageExtension } from '../middleware/upload.js';
export const uploadDir = fileURLToPath(new URL('../../uploads/', import.meta.url));
export async function saveImage(file) {
  const ext = imageExtension(file);
  if (!ext) return null;
  const name = randomUUID() + '.' + ext;
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, name), file.buffer, { flag: 'wx' });
  return name;
}
export async function removeImage(name) {
  if (name) await unlink(path.join(uploadDir, path.basename(name))).catch(() => {});
}