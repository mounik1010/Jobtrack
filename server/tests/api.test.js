const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app } = require('../server');

let mongoServer;
let server;
let baseUrl;

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  return { status: res.status, data };
};

test.before(async () => {
  mongoServer = await MongoMemoryServer.create({
    binary: {
      downloadDir: path.resolve(__dirname, '..', '.mongodb-binaries'),
    },
  });
  await mongoose.connect(mongoServer.getUri());

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('1. Health endpoint reports connected database', async () => {
  const { status, data } = await request('/api/health');
  assert.equal(status, 200);
  assert.equal(data.success, true);
  assert.equal(data.database, 'connected');
});

test('2. Validation errors return 400 for missing fields, invalid URL, and negative package', async () => {
  const missingFields = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({ companyName: '', jobRole: '' }),
  });
  assert.equal(missingFields.status, 400);
  assert.equal(missingFields.data.success, false);

  const badUrl = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Acme',
      jobRole: 'Developer',
      packageType: 'Not specified',
      jobLink: 'not-a-valid-url',
    }),
  });
  assert.equal(badUrl.status, 400);

  const negativePkg = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Acme',
      jobRole: 'Developer',
      packageType: 'Annual (LPA)',
      package: -5,
    }),
  });
  assert.equal(negativePkg.status, 400);
});

test('3. Create, read, update with status history, stats, search/filter/sort, and delete', async () => {
  // Create #1
  const created1 = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Google',
      jobRole: 'Software Engineer Intern',
      package: 12,
      packageType: 'Annual (LPA)',
      appliedDate: '2026-12-10',
      jobLink: 'https://careers.google.com/jobs/123',
      status: 'Applied',
      notes: 'Applied via university portal',
    }),
  });
  assert.equal(created1.status, 201);
  assert.equal(created1.data.data.statusHistory.length, 1);
  assert.equal(created1.data.data.statusHistory[0].previousStatus, null);
  assert.equal(created1.data.data.statusHistory[0].newStatus, 'Applied');

  const id1 = created1.data.data._id;

  // Create #2 without specified package
  const created2 = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Microsoft',
      jobRole: 'Backend Engineer',
      packageType: 'Not specified',
      appliedDate: '2026-12-15',
      status: 'Interview',
    }),
  });
  assert.equal(created2.status, 201);
  assert.equal(created2.data.data.package, null);

  // Create #3 Monthly stipend
  const created3 = await request('/api/applications', {
    method: 'POST',
    body: JSON.stringify({
      companyName: 'Razorpay',
      jobRole: 'Product Intern',
      package: 50000,
      packageType: 'Monthly',
      appliedDate: '2026-12-12',
      status: 'Offer',
    }),
  });
  assert.equal(created3.status, 201);

  // Update #1 without changing status -> no duplicate statusHistory entry
  const noStatusChange = await request(`/api/applications/${id1}`, {
    method: 'PUT',
    body: JSON.stringify({
      companyName: 'Google India',
      jobRole: 'Software Engineer Intern',
      package: 14,
      packageType: 'Annual (LPA)',
      appliedDate: '2026-12-10',
      status: 'Applied',
      notes: 'Updated compensation estimate',
    }),
  });
  assert.equal(noStatusChange.status, 200);
  assert.equal(noStatusChange.data.data.companyName, 'Google India');
  assert.equal(noStatusChange.data.data.statusHistory.length, 1);

  // Update #1 changing status Applied -> Assessment -> Interview
  const toAssessment = await request(`/api/applications/${id1}`, {
    method: 'PUT',
    body: JSON.stringify({
      companyName: 'Google India',
      jobRole: 'Software Engineer Intern',
      package: 14,
      packageType: 'Annual (LPA)',
      appliedDate: '2026-12-10',
      status: 'Assessment',
    }),
  });
  assert.equal(toAssessment.status, 200);
  assert.equal(toAssessment.data.data.statusHistory.length, 2);
  assert.equal(toAssessment.data.data.statusHistory[1].previousStatus, 'Applied');
  assert.equal(toAssessment.data.data.statusHistory[1].newStatus, 'Assessment');

  // Verify stats endpoint
  const statsRes = await request('/api/applications/stats');
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.data.data.total, 3);
  assert.equal(statsRes.data.data.assessment, 1);
  assert.equal(statsRes.data.data.interview, 1);
  assert.equal(statsRes.data.data.offer, 1);
  assert.equal(statsRes.data.data.rejected, 0);

  // Verify package sorting puts "Not specified" at the end for both desc and asc
  const sortDesc = await request('/api/applications?sortBy=package&order=desc');
  assert.equal(sortDesc.status, 200);
  assert.equal(sortDesc.data.data[0].companyName, 'Google India'); // 14 LPA
  assert.equal(sortDesc.data.data[1].companyName, 'Razorpay'); // 50k/mo = 6 LPA
  assert.equal(sortDesc.data.data[2].companyName, 'Microsoft'); // Not specified

  const sortAsc = await request('/api/applications?sortBy=package&order=asc');
  assert.equal(sortAsc.status, 200);
  assert.equal(sortAsc.data.data[0].companyName, 'Razorpay');
  assert.equal(sortAsc.data.data[1].companyName, 'Google India');
  assert.equal(sortAsc.data.data[2].companyName, 'Microsoft'); // Still at end!

  // Verify invalid ObjectId returns 400 and nonexistent valid ObjectId returns 404
  const badId = await request('/api/applications/not-an-id');
  assert.equal(badId.status, 400);

  const missingId = await request('/api/applications/507f1f77bcf86cd799439011');
  assert.equal(missingId.status, 404);

  // Delete #1 and confirm stats & getById reflect deletion
  const deleted = await request(`/api/applications/${id1}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);

  const afterDeleteGet = await request(`/api/applications/${id1}`);
  assert.equal(afterDeleteGet.status, 404);

  const statsAfterDelete = await request('/api/applications/stats');
  assert.equal(statsAfterDelete.data.data.total, 2);
  assert.equal(statsAfterDelete.data.data.assessment, 0);
});
