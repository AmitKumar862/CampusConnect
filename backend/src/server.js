import mongoose from 'mongoose';
import { env, validateEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { app } from './app.js';
try {
  validateEnv();
  await connectDatabase();
  const server = app.listen(env.port, env.host, () => console.log('CampusConnect API listening on port ' + env.port));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  });
} catch (err) { console.error(err.message); process.exitCode = 1; }