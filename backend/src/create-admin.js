import mongoose from 'mongoose';
import { validateEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
try {
  validateEnv();
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_DEPARTMENT } = process.env;
  if (![ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_DEPARTMENT].every(v => typeof v === 'string' && v.trim()) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL.trim()) || ADMIN_PASSWORD.length < 8 || Buffer.byteLength(ADMIN_PASSWORD) > 72)
    throw new Error('Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME and ADMIN_DEPARTMENT. Passwords must be 8–72 bytes.');
  await connectDatabase();
  if (await User.exists({ email: ADMIN_EMAIL.trim().toLowerCase() })) throw new Error('An account with this email already exists.');
  await User.create({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD, name: ADMIN_NAME, department: ADMIN_DEPARTMENT, role: 'admin' });
  console.log('Administrator created.');
} catch (err) { console.error(err.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }