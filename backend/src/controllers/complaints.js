import { randomUUID } from 'node:crypto';
import path from 'node:path';
import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import { saveImage, removeImage, uploadDir } from '../services/images.js';
import { CATEGORIES } from '../utils/constants.js';
import { asyncRoute, HttpError } from '../utils/errors.js';
function fields(body) {
  const { title, description, category } = body;
  if (typeof title !== 'string' || title.trim().length < 5 || title.trim().length > 120 ||
      typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 3000 ||
      !CATEGORIES.includes(category)) throw new HttpError(400, 'Enter a valid title, description and category.');
  return { title: title.trim(), description: description.trim(), category };
}
export async function findComplaint(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Complaint not found.');
  const item = await Complaint.findById(id).populate('studentId', 'name email department enrollmentNumber');
  if (!item) throw new HttpError(404, 'Complaint not found.');
  return item;
}
function checkAccess(item, user) {
  if (user.role !== 'admin' && String(item.studentId?._id || item.studentId) !== String(user._id))
    throw new HttpError(403, 'Access denied.');
}
export const create = asyncRoute(async (req, res) => {
  const data = fields(req.body);
  const image = await saveImage(req.file);
  try {
    const item = await Complaint.create({ ...data, complaintId: 'CC-' + randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(),
      studentId: req.user._id, image, history: [{ type: 'created', message: 'Complaint submitted.', actor: req.user._id }] });
    res.status(201).json({ complaint: item });
  } catch (err) { await removeImage(image); throw err; }
});
export const mine = asyncRoute(async (req, res) => {
  const items = await Complaint.find({ studentId: req.user._id }).sort({ createdAt: -1 });
  res.json({ complaints: items });
});
export const detail = asyncRoute(async (req, res) => {
  const item = await findComplaint(req.params.id);
  checkAccess(item, req.user);
  res.json({ complaint: item });
});
export const image = asyncRoute(async (req, res) => {
  const item = await findComplaint(req.params.id);
  checkAccess(item, req.user);
  if (!item.image) throw new HttpError(404, 'Image not found.');
  res.set('Cache-Control', 'private, no-store').sendFile(path.join(uploadDir, path.basename(item.image)));
});
export const update = asyncRoute(async (req, res) => {
  const item = await findComplaint(req.params.id);
  checkAccess(item, req.user);
  if (item.status !== 'Pending') throw new HttpError(409, 'Only pending complaints can be edited.');
  const data = fields(req.body);
  const newImage = await saveImage(req.file);
  const oldImage = item.image;
  if (newImage) data.image = newImage;
  else if (req.body.removeImage === 'true') data.image = null;
  let updated;
  try {
    updated = await Complaint.findOneAndUpdate(
      { _id: item._id, studentId: req.user._id, status: 'Pending', __v: item.__v },
      { $set: data, $inc: { __v: 1 }, $push: { history: { type: 'edited', message: 'Complaint updated.', actor: req.user._id } } },
      { new: true, runValidators: true }
    );
    if (!updated) throw new HttpError(409, 'Complaint changed. Refresh and try again.');
  } catch (err) { await removeImage(newImage); throw err; }
  if (oldImage !== updated.image) await removeImage(oldImage);
  res.json({ complaint: updated });
});
export const remove = asyncRoute(async (req, res) => {
  const item = await findComplaint(req.params.id);
  checkAccess(item, req.user);
  if (item.status !== 'Pending') throw new HttpError(409, 'Only pending complaints can be deleted.');
  const deleted = await Complaint.findOneAndDelete({ _id: item._id, studentId: req.user._id, status: 'Pending', __v: item.__v });
  if (!deleted) throw new HttpError(409, 'Complaint changed. Refresh and try again.');
  await removeImage(item.image);
  res.json({ message: 'Complaint deleted.' });
});