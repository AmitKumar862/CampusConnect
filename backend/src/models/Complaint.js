import mongoose from 'mongoose';
import { CATEGORIES, STATUSES, PRIORITIES } from '../utils/constants.js';
const eventSchema = new mongoose.Schema({
  type: { type: String, enum: ['created', 'edited', 'status', 'priority', 'remark'], required: true },
  message: { type: String, required: true, maxlength: 2000 },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  at: { type: Date, default: Date.now },
}, { _id: false });
const schema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  category: { type: String, enum: CATEGORIES, required: true },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Pending' },
  image: { type: String, default: null },
  adminRemarks: { type: String, maxlength: 2000, default: '' },
  resolvedAt: { type: Date, default: null },
  history: [eventSchema],
}, { timestamps: true });
schema.index({ studentId: 1, createdAt: -1 });
schema.index({ status: 1, category: 1, priority: 1, createdAt: -1 });
export default mongoose.model('Complaint', schema);