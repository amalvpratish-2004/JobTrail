const { beforeAll, describe, expect, it } = require('@jest/globals');
const request = require('supertest');
const Application = require('../src/models/Application');
const { registerAndLogin } = require('./helpers');

let app;

beforeAll(() => {
  app = require('../src/app');
});

function mondayUtcThisWeek() {
  const now = new Date();
  const daysSinceMonday = (now.getUTCDay() + 6) % 7;
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysSinceMonday),
  );
}

describe('applications stats API', () => {
  it('returns hand-calculated totals, status counts, response rate, and follow-up metrics', async () => {
    const { token, user } = await registerAndLogin(app);
    const monday = mondayUtcThisWeek();
    const recent = new Date(monday.getTime() + 60 * 60 * 1000);
    const past = new Date(monday.getTime() - 7 * 24 * 60 * 60 * 1000);
    const expiredFollowUp = new Date(Date.now() - 60 * 60 * 1000);
    await Application.create([
      {
        user: user._id,
        company: 'Applied Old',
        role: 'Engineer',
        status: 'applied',
        appliedDate: past,
        followUpDate: expiredFollowUp,
      },
      {
        user: user._id,
        company: 'Applied Recent',
        role: 'Engineer',
        status: 'applied',
        appliedDate: recent,
      },
      {
        user: user._id,
        company: 'Interview',
        role: 'Engineer',
        status: 'interview',
        appliedDate: recent,
        followUpDate: expiredFollowUp,
      },
      {
        user: user._id,
        company: 'Offer',
        role: 'Engineer',
        status: 'offer',
        appliedDate: recent,
      },
      {
        user: user._id,
        company: 'Rejected',
        role: 'Engineer',
        status: 'rejected',
        appliedDate: recent,
      },
      {
        user: user._id,
        company: 'Wishlist',
        role: 'Engineer',
        status: 'wishlist',
        appliedDate: recent,
        followUpDate: expiredFollowUp,
      },
    ]);

    const response = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        total: 6,
        byStatus: { wishlist: 1, applied: 2, interview: 1, offer: 1, rejected: 1 },
        responseRate: 60,
        appliedThisWeek: 5,
        overdueFollowUps: 2,
      },
    });
    expect(await Application.countDocuments({ user: user._id })).toBe(6);
  });

  it('returns zero counts and a finite zero response rate for a new user', async () => {
    const { token } = await registerAndLogin(app);
    const response = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        total: 0,
        byStatus: { wishlist: 0, applied: 0, interview: 0, offer: 0, rejected: 0 },
        responseRate: 0,
        appliedThisWeek: 0,
        overdueFollowUps: 0,
      },
    });
    expect(Number.isNaN(response.body.data.responseRate)).toBe(false);
  });

  it('includes only the authenticated user’s application statistics', async () => {
    const owner = await registerAndLogin(app);
    const other = await registerAndLogin(app);
    await Application.create([
      {
        user: owner.user._id,
        company: 'Owner Applied',
        role: 'Engineer',
        status: 'applied',
      },
      {
        user: other.user._id,
        company: 'Other Offer',
        role: 'Engineer',
        status: 'offer',
      },
    ]);

    const response = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${owner.token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        total: 1,
        byStatus: { wishlist: 0, applied: 1, interview: 0, offer: 0, rejected: 0 },
        responseRate: 0,
        appliedThisWeek: 0,
        overdueFollowUps: 0,
      },
    });
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/api/applications/stats');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: 'Not authorized, no token provided',
    });
  });
});
