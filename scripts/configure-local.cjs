const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const target = path.join(__dirname, '../backend/.env');
if (fs.existsSync(target)) {
  console.error('backend/.env already exists. It was left unchanged.');
  process.exit(1);
}
let content = fs.readFileSync(path.join(__dirname, '../backend/.env.example'), 'utf8');
content = content.replace('JWT_SECRET=', 'JWT_SECRET=' + randomBytes(48).toString('hex'));
if (process.argv.includes('--demo')) {
  content = content.replace('DEMO_ADMIN_EMAIL=', 'DEMO_ADMIN_EMAIL=admin@example.test')
    .replace('DEMO_STUDENT_EMAIL=', 'DEMO_STUDENT_EMAIL=student@example.test')
    .replace('DEMO_ADMIN_PASSWORD=', 'DEMO_ADMIN_PASSWORD=' + randomBytes(18).toString('base64url'))
    .replace('DEMO_STUDENT_PASSWORD=', 'DEMO_STUDENT_PASSWORD=' + randomBytes(18).toString('base64url'));
}
fs.writeFileSync(target, content, { flag: 'wx', mode: 0o600 });
console.log('Created backend/.env. Review its database settings before starting.');
