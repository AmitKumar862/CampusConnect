import mongoose from 'mongoose';
import { validateEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import Complaint from './models/Complaint.js';
import { randomUUID } from 'node:crypto';
try {
  validateEnv();
  const { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD } = process.env;
  if (![DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD].every(Boolean) ||
      [DEMO_ADMIN_PASSWORD, DEMO_STUDENT_PASSWORD].some(p => p.length < 8 || Buffer.byteLength(p) > 72))
    throw new Error('Set demo emails and passwords (8–72 bytes) in backend/.env first.');
  await connectDatabase();
  async function ensureUser(email, password, role, name) {
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      if (existing.role !== role) throw new Error('Existing account has a different role.');
      return existing;
    }
    return User.create({ email, password, role, name, department: 'Computer Science',
      ...(role === 'student' ? { enrollmentNumber: 'DEMO-CS-001' } : {}) });
  }
  await ensureUser(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, 'admin', 'Campus Administrator');
  const student = await ensureUser(DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD, 'student', 'Alex Morgan');
  if (!(await Complaint.exists({ studentId: student._id }))) {
    const examples = [
      ['Projector not working in Block A', 'The projector in classroom A-204 does not display the laptop signal.', 'Classroom', 'Pending', 'Medium'],
      ['Wi-Fi connectivity in library', 'The second floor library connection keeps dropping during study hours.', 'Internet & Wi-Fi', 'In Progress', 'High'],
      ['Water cooler maintenance', 'The water cooler near the computer lab needs servicing.', 'Water Supply', 'Resolved', 'Low'],
    ];
    for (const [title, description, category, status, priority] of examples) {
      await Complaint.create({ complaintId: 'CC-' + randomUUID().replaceAll('-', '').slice(0,12).toUpperCase(),
        studentId: student._id, title, description, category, status, priority,
        resolvedAt: status === 'Resolved' ? new Date() : null,
        adminRemarks: status === 'Resolved' ? 'The cooler has been serviced.' : '',
        history: [{ type: 'created', message: 'Demo complaint created.', actor: student._id }] });
    }
  }
  console.log('Demo accounts and sample complaints are ready. Existing passwords were unchanged.');
} catch (err) { console.error(err.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }