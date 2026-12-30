const { chromium } = require('playwright-core');
const fs = require('node:fs');
const assert = require('node:assert/strict');
process.loadEnvFile('backend/.env');
const base = process.env.SMOKE_URL || 'http://localhost:5173';
const executablePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
async function api(path, method, body, token) {
  const res = await fetch(base+'/api'+path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer '+token } : {}) },
    body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error('Smoke cleanup request failed: '+res.status);
  return data;
}
async function clean(id) {
  const student = await api('/auth/login', 'POST', { email: process.env.DEMO_STUDENT_EMAIL, password: process.env.DEMO_STUDENT_PASSWORD });
  const admin = await api('/auth/login', 'POST', { email: process.env.DEMO_ADMIN_EMAIL, password: process.env.DEMO_ADMIN_PASSWORD });
  await api('/admin/complaints/'+id+'/status', 'PATCH', { status: 'Pending' }, admin.token);
  await api('/complaints/'+id, 'DELETE', null, student.token);
  await api('/auth/logout', 'POST', null, student.token);
  await api('/auth/logout', 'POST', null, admin.token);
}
(async () => {
  fs.mkdirSync('docs/screenshots', { recursive: true });
  const browser = await chromium.launch({ executablePath, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  const errors = [];
  let createdId;
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(base + '/login');
    await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
    await page.screenshot({ path: 'docs/screenshots/login.png', fullPage: true });
    await page.getByLabel('Email address').fill(process.env.DEMO_STUDENT_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(process.env.DEMO_STUDENT_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.getByRole('heading', { name: /Welcome back, Alex/ }).waitFor();
    await page.getByText('Projector not working in Block A').first().waitFor();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: 'docs/screenshots/student-dashboard.png', fullPage: true });
    await page.getByRole('link', { name: 'New complaint' }).first().click();
    await page.getByLabel('Complaint title').fill('Browser smoke test water issue');
    await page.getByLabel('Category', { exact: true }).selectOption('Water Supply');
    await page.getByLabel('Description').fill('Water supply needs attention near the testing room.');
    await page.getByRole('button', { name: 'Submit complaint' }).click();
    await page.getByRole('heading', { name: 'Browser smoke test water issue' }).waitFor();
    createdId = new URL(page.url()).pathname.split('/').pop();
    const detailUrl = page.url();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.getByRole('button', { name: 'Administrator' }).click();
    await page.getByLabel('Email address').fill(process.env.DEMO_ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(process.env.DEMO_ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.getByRole('heading', { name: 'Campus overview' }).waitFor();
    await page.goto(detailUrl);
    await page.getByRole('heading', { name: 'Manage complaint' }).waitFor();
    await page.getByLabel('Status', { exact: true }).selectOption('In Progress');
    await page.getByLabel('Priority', { exact: true }).selectOption('High');
    await page.getByLabel('Administrator remarks').fill('Maintenance team has been assigned.');
    await page.getByRole('button', { name: 'Save updates' }).click();
    await page.getByText('Maintenance team has been assigned.').first().waitFor();
    await clean(createdId); createdId = null;
    await page.getByRole('link', { name: 'Overview', exact: true }).click();
    await page.getByRole('heading', { name: 'Campus overview' }).waitFor();
    await page.getByText('Projector not working in Block A').first().waitFor();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: 'docs/screenshots/admin-dashboard.png', fullPage: true, style: '.app-shell{position:relative}.sidebar{position:absolute;height:100%}' });
    await page.getByRole('link', { name: 'Reports', exact: true }).click();
    await page.getByRole('heading', { name: 'Complaints by status' }).waitFor();
    await page.waitForTimeout(1800);
    await page.screenshot({ path: 'docs/screenshots/reports.png', fullPage: true, style: '.app-shell{position:relative}.sidebar{position:absolute;height:100%}' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('link', { name: 'Students', exact: true }).click();
    await page.getByRole('heading', { name: 'Students', exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Browser smoke test passed: student submission, admin updates, reports and mobile navigation.');
  } finally {
    if (createdId) await clean(createdId).catch(e => console.error(e.message));
    await browser.close();
  }
})().catch(e => { console.error(e.message); process.exitCode = 1; });