import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import RevokedToken from '../models/RevokedToken.js';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { asyncRoute, HttpError } from '../utils/errors.js';
const session = user => ({
  token: jwt.sign({}, env.jwtSecret, { subject: String(user._id), jwtid: randomUUID(), expiresIn: env.jwtExpires, algorithm: 'HS256' }),
  user: user.publicProfile(),
});
export const register = asyncRoute(async (req, res) => {
  const { name, email, password, department, enrollmentNumber } = req.body;
  if (![name, email, password, department, enrollmentNumber].every(x => typeof x === 'string' && x.trim()))
    throw new HttpError(400, 'All registration fields are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 8 || Buffer.byteLength(password) > 72)
    throw new HttpError(400, 'Enter a valid email and a password of at least 8 characters (maximum 72 bytes).');
  const user = await User.create({ name, email, password, department, enrollmentNumber });
  res.status(201).json(session(user));
});
export const login = asyncRoute(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72)
    throw new HttpError(401, 'Invalid email or password.');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, 'Invalid email or password.');
  res.json(session(user));
});
export const me = (req, res) => res.json({ user: req.user.publicProfile() });
export const logout = asyncRoute(async (req, res) => {
  const { jti, exp } = req.sessionPayload;
  await RevokedToken.updateOne({ tokenId: jti }, { $setOnInsert: { tokenId: jti, expiresAt: new Date(exp * 1000) } }, { upsert: true });
  res.json({ message: 'Signed out.' });
});
