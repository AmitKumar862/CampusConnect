import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
process.env.JWT_SECRET = randomBytes(48).toString('hex');
const uri = process.env.MONGO_TEST_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';
test('CampusConnect API integration', async t => {
  const dbName = 'campusconnect_test_' + randomBytes(8).toString('hex');
  let server, connected = false;
  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 8000 });
    connected = true;
    const { app } = await import('../src/app.js');
    const { default: User } = await import('../src/models/User.js');
    await Promise.all([User.init(), (await import('../src/models/Complaint.js')).default.init()]);
    const password = randomBytes(16).toString('hex');
    await User.create({ name: 'Test Administrator', email: 'admin@example.test', password, role: 'admin', department: 'Operations' });
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/api';
    async function request(path, { method = 'GET', token, body } = {}) {
      const headers = {};
      if (token) headers.Authorization = 'Bearer ' + token;
      if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
      const response = await fetch(base + path, { method, headers, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
      const json = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
      return { status: response.status, json, response };
    }
    let student, admin, other, id;
    const registration = { name: 'Test Student', email: 'student@example.test', password, department: 'CS', enrollmentNumber: 'TEST-001', role: 'admin' };
    await t.test('registration forces student role and protects admin endpoints', async () => {
      const r = await request('/auth/register', { method: 'POST', body: registration });
      assert.equal(r.status, 201); assert.equal(r.json.user.role, 'student'); student = r.json.token;
      assert.equal((await request('/admin/dashboard', { token: student })).status, 403);
      assert.equal((await request('/complaints/my')).status, 401);
      assert.equal((await request('/auth/register', { method: 'POST', body: registration })).status, 409);
      assert.equal((await request('/auth/login', { method: 'POST', body: { email: registration.email, password: 'wrong' } })).status, 401);
    });
    await t.test('admin login and separate student', async () => {
      const a = await request('/auth/login', { method: 'POST', body: { email: 'admin@example.test', password } });
      assert.equal(a.status, 200); admin = a.json.token;
      const o = await request('/auth/register', { method: 'POST', body: { ...registration, email: 'other@example.test', enrollmentNumber: 'TEST-002' } });
      other = o.json.token;
    });
    await t.test('create, upload, edit, and protect ownership', async () => {
      const form = new FormData();
      form.append('title', 'Broken classroom projector'); form.append('description', 'Projector in room 204 has stopped working.'); form.append('category', 'Classroom');
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aZkAAAAASUVORK5CYII=', 'base64');
      form.append('image', new Blob([png], { type: 'image/png' }), 'test.png');
      const r = await request('/complaints', { method: 'POST', token: student, body: form });
      assert.equal(r.status, 201); id = r.json.complaint._id; assert.ok(r.json.complaint.image);
      assert.equal((await request('/complaints/'+id, { token: other })).status, 403);
      assert.equal((await request('/complaints/'+id+'/image', { token: other })).status, 403);
      assert.equal((await request('/complaints/'+id+'/image', { token: student })).status, 200);
      const edit = await request('/complaints/'+id, { method: 'PUT', token: student, body: { title: 'Projector needs repair', description: 'Projector in room 204 has stopped working.', category: 'Classroom' } });
      assert.equal(edit.status, 200);
      assert.equal((await request('/complaints/my', { token: student })).json.complaints.length, 1);
    });
    await t.test('admin management, filters, history and analytics', async () => {
      for (const [kind, body] of [['status',{status:'In Progress'}],['priority',{priority:'High'}],['remarks',{remarks:'Technician assigned.'}]]) {
        assert.equal((await request('/admin/complaints/'+id+'/'+kind, { method: 'PATCH', token: admin, body })).status, 200);
      }
      assert.equal((await request('/complaints/'+id, { method: 'DELETE', token: student })).status, 409);
      const detail = (await request('/complaints/'+id, { token: student })).json.complaint;
      assert.equal(detail.adminRemarks, 'Technician assigned.'); assert.ok(detail.history.length >= 5);
      assert.equal((await request('/admin/complaints?priority=High&status=In%20Progress', { token: admin })).json.complaints.length, 1);
      assert.equal((await request('/admin/dashboard', { token: admin })).json.total, 1);
      assert.equal((await request('/admin/users', { token: admin })).json.students.length, 2);
      const resolved = await request('/admin/complaints/'+id+'/status', { method: 'PATCH', token: admin, body: { status: 'Resolved' } });
      assert.ok(resolved.json.complaint.resolvedAt);
    });
    await t.test('logout revokes the current session', async () => {
      assert.equal((await request('/auth/logout', { method: 'POST', token: other })).status, 200);
      assert.equal((await request('/auth/me', { token: other })).status, 401);
      assert.equal((await request('/auth/me', { token: student })).status, 200);
    });
    await t.test('pending complaint deletion and invalid input', async () => {
      assert.equal((await request('/complaints', { method: 'POST', token: student, body: { title: 'x' } })).status, 400);
      const r = await request('/complaints', { method: 'POST', token: student, body: { title: 'Water cooler issue', description: 'The water cooler is not working.', category: 'Water Supply' } });
      assert.equal(r.status, 201);
      assert.equal((await request('/complaints/'+r.json.complaint._id, { method: 'DELETE', token: student })).status, 200);
    });
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    if (connected && mongoose.connection.name === dbName) {
      const Complaint = (await import('../src/models/Complaint.js')).default;
      const images = await Complaint.find({ image: { $ne: null } }).select('image');
      const { removeImage } = await import('../src/services/images.js');
      await Promise.all(images.map(x => removeImage(x.image)));
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  }
});