import jwt from 'jsonwebtoken';
import RevokedToken from '../models/RevokedToken.js';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { asyncRoute, HttpError } from '../utils/errors.js';
export const authenticate = asyncRoute(async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, 'Please sign in to continue.');
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }); }
  catch { throw new HttpError(401, 'Your session has expired. Please sign in again.'); }
  if (!payload.jti || !payload.exp || await RevokedToken.exists({ tokenId: payload.jti })) throw new HttpError(401, 'Your session has ended. Please sign in again.');
  req.sessionPayload = payload;
  const user = await User.findById(payload.sub);
  if (!user) throw new HttpError(401, 'Account not found.');
  req.user = user;
  next();
});
export const requireRole = role => (req, res, next) => {
  if (req.user.role !== role) return next(new HttpError(403, 'Access denied.'));
  next();
};