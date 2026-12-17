const { beforeAll, describe, expect, it } = require('@jest/globals');
const request = require('supertest');
const Application = require('../src/models/Application');
const { registerAndLogin } = require('./helpers');

let app;

beforeAll(() => {
  app = require('../src/app');
});

async function createApplication(token, fields = {}) {
  return request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${token}`)
    .send({ company: 'Acme', role: 'Engineer', ...fields });
}

describe('applications API', () => {
  it('creates an application for the caller and ignores a supplied user field', async () => {
    const owner = await registerAndLogin(app);
    const other = await registerAndLogin(app);
    const response = await createApplication(owner.token, {
      user: other.user._id.toString(),
      company: 'Acme',
      role: 'Engineer',
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      data: { company: 'Acme', role: 'Engineer', status: 'wishlist' },
    });
    const saved = await Application.findById(response.body.data._id);
    expect(saved).not.toBeNull();
    expect(saved.user.toString()).toBe(owner.user._id.toString());
  });

  it.each([
    [{ role: 'Engineer' }],
    [{ company: 'Acme', role: 'Engineer', status: 'invalid' }],
  ])('rejects invalid create data with a structured 400', async (body) => {
    const { token } = await registerAndLogin(app);
    const response = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, message: 'Validation failed' });
    expect(response.body.errors).toEqual(expect.any(Array));
    expect(await Application.countDocuments()).toBe(0);
  });

  it('lists only the caller’s applications and filters by status', async () => {
    const owner = await registerAndLogin(app);
    const other = await registerAndLogin(app);
    await createApplication(owner.token, { company: 'Applied Co', status: 'applied' });
    await createApplication(owner.token, { company: 'Wishlist Co', status: 'wishlist' });
    await createApplication(other.token, { company: 'Other User Co', status: 'applied' });

    const all = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(all.status).toBe(200);
    expect(all.body.success).toBe(true);
    expect(all.body.data).toHaveLength(2);
    expect(all.body.data.map((item) => item.company).sort()).toEqual([
      'Applied Co',
      'Wishlist Co',
    ]);
    expect(await Application.countDocuments({ user: owner.user._id })).toBe(2);

    const filtered = await request(app)
      .get('/api/applications?status=applied')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].company).toBe('Applied Co');
    expect(filtered.body.pagination).toMatchObject({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('escapes special regex characters in search', async () => {
    const { token } = await registerAndLogin(app);
    await createApplication(token, { company: 'Acme (.*) Labs' });
    await createApplication(token, { company: 'Acme unrelated Labs' });

    const response = await request(app)
      .get(`/api/applications?search=${encodeURIComponent('(.*')}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.map((item) => item.company)).toEqual(['Acme (.*) Labs']);
    expect(response.body.pagination.total).toBe(1);
  });

  it('sorts and paginates results with metadata, and clamps limits to 50', async () => {
    const { token } = await registerAndLogin(app);
    await createApplication(token, { company: 'Charlie' });
    await createApplication(token, { company: 'Alpha' });
    await createApplication(token, { company: 'Bravo' });

    const page = await request(app)
      .get('/api/applications?sort=company_asc&page=2&limit=1')
      .set('Authorization', `Bearer ${token}`);
    expect(page.status).toBe(200);
    expect(page.body.data.map((item) => item.company)).toEqual(['Bravo']);
    expect(page.body.pagination).toEqual({ page: 2, limit: 1, total: 3, totalPages: 3 });

    const clamped = await request(app)
      .get('/api/applications?limit=999')
      .set('Authorization', `Bearer ${token}`);
    expect(clamped.status).toBe(200);
    expect(clamped.body.pagination.limit).toBe(50);
    expect(clamped.body.data).toHaveLength(3);

    const invalidSort = await request(app)
      .get('/api/applications?sort=not-a-sort')
      .set('Authorization', `Bearer ${token}`);
    expect(invalidSort.status).toBe(400);
    expect(invalidSort.body).toMatchObject({ success: false, message: 'Validation failed' });
  });

  it('gets own applications and returns 404 for another user and 400 for invalid IDs', async () => {
    const owner = await registerAndLogin(app);
    const other = await registerAndLogin(app);
    const created = await createApplication(owner.token, { company: 'Owned Co' });

    const own = await request(app)
      .get(`/api/applications/${created.body.data._id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(own.status).toBe(200);
    expect(own.body.data.company).toBe('Owned Co');

    const foreign = await request(app)
      .get(`/api/applications/${created.body.data._id}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(foreign.status).toBe(404);
    expect(foreign.body).toMatchObject({ success: false, message: 'Application not found' });

    const invalid = await request(app)
      .get('/api/applications/not-an-id')
      .set('Authorization', `Bearer ${owner.token}`);
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: 'Validation failed' });
  });

  it('updates applications and can clear optional fields', async () => {
    const { token, user } = await registerAndLogin(app);
    const created = await createApplication(token, {
      location: 'Remote',
      jobUrl: 'https://example.com/job',
      salary: 120000,
      appliedDate: '2026-01-02T00:00:00.000Z',
      followUpDate: '2026-01-03T00:00:00.000Z',
      notes: 'Follow up',
    });

    const updated = await request(app)
      .put(`/api/applications/${created.body.data._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Updated Co', salary: 130000 });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      success: true,
      data: { company: 'Updated Co', salary: 130000 },
    });
    expect((await Application.findById(created.body.data._id)).user.toString()).toBe(
      user._id.toString(),
    );

    const cleared = await request(app)
      .put(`/api/applications/${created.body.data._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        location: '',
        jobUrl: null,
        salary: null,
        appliedDate: null,
        followUpDate: null,
        notes: '',
      });
    expect(cleared.status).toBe(200);
    expect(cleared.body).toMatchObject({
      success: true,
      data: { company: 'Updated Co', role: 'Engineer' },
    });
    const saved = await Application.findById(created.body.data._id).lean();
    for (const field of [
      'location',
      'jobUrl',
      'salary',
      'appliedDate',
      'followUpDate',
      'notes',
    ]) {
      expect(saved).not.toHaveProperty(field);
      expect(cleared.body.data).not.toHaveProperty(field);
    }

    const empty = await request(app)
      .put(`/api/applications/${created.body.data._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(empty.status).toBe(400);
    expect(empty.body).toMatchObject({ success: false, message: 'Validation failed' });
  });

  it('patches valid status and rejects invalid status', async () => {
    const { token } = await registerAndLogin(app);
    const created = await createApplication(token);

    const updated = await request(app)
      .patch(`/api/applications/${created.body.data._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('interview');
    expect((await Application.findById(created.body.data._id)).status).toBe('interview');

    const invalid = await request(app)
      .patch(`/api/applications/${created.body.data._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'unknown' });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: 'Validation failed' });
  });

  it('prevents another user from updating, patching, or deleting an application', async () => {
    const owner = await registerAndLogin(app);
    const other = await registerAndLogin(app);
    const created = await createApplication(owner.token);
    const id = created.body.data._id;

    const put = await request(app)
      .put(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ company: 'Hijacked' });
    expect(put.status).toBe(404);
    expect(put.body).toMatchObject({ success: false, message: 'Application not found' });

    const patch = await request(app)
      .patch(`/api/applications/${id}/status`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ status: 'offer' });
    expect(patch.status).toBe(404);
    expect(patch.body).toMatchObject({ success: false, message: 'Application not found' });

    const deleted = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(deleted.status).toBe(404);
    expect(deleted.body).toMatchObject({ success: false, message: 'Application not found' });
    expect((await Application.findById(id)).company).toBe('Acme');
  });

  it('deletes an owned application and returns 404 when deleting it again', async () => {
    const { token } = await registerAndLogin(app);
    const created = await createApplication(token);
    const id = created.body.data._id;

    const deleted = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body).toEqual({ success: true, data: { id } });
    expect(await Application.findById(id)).toBeNull();

    const repeated = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(repeated.status).toBe(404);
    expect(repeated.body).toMatchObject({ success: false, message: 'Application not found' });
  });
});
