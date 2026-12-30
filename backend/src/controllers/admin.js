import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import { findComplaint } from './complaints.js';
import { CATEGORIES, STATUSES, PRIORITIES } from '../utils/constants.js';
import { asyncRoute, HttpError } from '../utils/errors.js';
export const list = asyncRoute(async (req, res) => {
  const filter = {};
  for (const [key, allowed] of Object.entries({ category: CATEGORIES, status: STATUSES, priority: PRIORITIES })) {
    if (req.query[key]) {
      if (!allowed.includes(req.query[key])) throw new HttpError(400, 'Invalid filter.');
      filter[key] = req.query[key];
    }
  }
  if (req.query.date) {
    const date = req.query.date;
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)))
      throw new HttpError(400, 'Invalid date.');
    const start = new Date(date);
    filter.createdAt = { $gte: start, $lt: new Date(start.getTime() + 86400000) };
  }
  const items = await Complaint.find(filter).populate('studentId', 'name email department enrollmentNumber').sort({ createdAt: -1 });
  res.json({ complaints: items });
});
export const change = kind => asyncRoute(async (req, res) => {
  const item = await findComplaint(req.params.id);
  if (kind === 'status') {
    if (!STATUSES.includes(req.body.status)) throw new HttpError(400, 'Invalid status.');
    item.status = req.body.status;
    item.resolvedAt = item.status === 'Resolved' ? (item.resolvedAt || new Date()) : null;
  } else if (kind === 'priority') {
    if (!PRIORITIES.includes(req.body.priority)) throw new HttpError(400, 'Invalid priority.');
    item.priority = req.body.priority;
  } else {
    if (typeof req.body.remarks !== 'string' || !req.body.remarks.trim() || req.body.remarks.trim().length > 2000)
      throw new HttpError(400, 'Enter a remark of up to 2,000 characters.');
    item.adminRemarks = req.body.remarks.trim();
  }
  item.history.push({ type: kind === 'remarks' ? 'remark' : kind, message: kind === 'remarks' ? item.adminRemarks : String(item[kind]), actor: req.user._id });
  await item.save();
  res.json({ complaint: item });
});
export const dashboard = asyncRoute(async (req, res) => {
  const [statuses, categories, priorities, students] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    User.countDocuments({ role: 'student' }),
  ]);
  res.json({ statuses, categories, priorities, students, total: statuses.reduce((n, x) => n + x.count, 0) });
});
export const users = asyncRoute(async (req, res) => {
  const students = await User.find({ role: 'student' }).select('name email department enrollmentNumber createdAt').sort({ createdAt: -1 });
  res.json({ students });
});