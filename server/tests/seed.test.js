const { describe, expect, it } = require('@jest/globals');
const User = require('../src/models/User');
const Application = require('../src/models/Application');

const demoEmail = 'demo@jobtrail.dev';
const demoPassword = 'Passw0rd123';

function runSeed(nodeEnv = 'test') {
  const { spawnSync } = require('child_process');
  const path = require('path');
  return spawnSync(process.execPath, ['src/seed.js'], {
    cwd: path.join(__dirname, '..'),
    encoding: 'utf8',
    env: {
      ...process.env,
      NODE_ENV: nodeEnv,
      MONGO_URI: process.env.MONGO_URI,
      JWT_SECRET: process.env.JWT_SECRET,
    },
  });
}

describe('demo seed data', () => {
  it('creates the expected demo account and 12 applications without touching other users', async () => {
    const otherPasswordHash = await User.hashPassword('Otherpass123');
    const otherUser = await User.create({
      name: 'Other User',
      email: 'other@jobtrail.dev',
      passwordHash: otherPasswordHash,
    });
    const otherApplication = await Application.create({
      user: otherUser._id,
      company: 'Independent Company',
      role: 'Software Engineer',
      status: 'applied',
    });

    const demoPasswordHash = await User.hashPassword(demoPassword);
    const demoUser = await User.create({
      name: 'Demo User',
      email: demoEmail,
      passwordHash: demoPasswordHash,
    });

    const applications = [
      ...['wishlist', 'wishlist'],
      ...['applied', 'applied', 'applied', 'applied'],
      ...['interview', 'interview', 'interview'],
      'offer',
      'rejected',
      'rejected',
    ].map((status, index) => {
      const appliedDate = status === 'wishlist'
        ? undefined
        : new Date(Date.now() - (index + 1) * 24 * 60 * 60 * 1000);
      return {
        user: demoUser._id,
        company: `Demo Company ${index + 1}`,
        role: 'Software Engineer',
        status,
        ...(appliedDate && { appliedDate }),
      };
    });
    applications[2].followUpDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    applications[6].followUpDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    await Application.insertMany(applications);

    const result = runSeed();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Created 1 demo user and 12 applications.');

    const seededUser = await User.findOne({ email: demoEmail }).select('+passwordHash');
    expect(seededUser).not.toBeNull();
    expect(seededUser.name).toBe('Demo User');
    expect(await seededUser.comparePassword(demoPassword)).toBe(true);

    const seededApplications = await Application.find({ user: seededUser._id }).lean();
    expect(seededApplications).toHaveLength(12);
    const statusCounts = seededApplications.reduce((counts, application) => {
      counts[application.status] = (counts[application.status] || 0) + 1;
      return counts;
    }, {});
    expect(statusCounts).toEqual({ wishlist: 2, applied: 4, interview: 3, offer: 1, rejected: 2 });
    expect(seededApplications.filter((application) => application.status === 'wishlist')
      .every((application) => !application.appliedDate)).toBe(true);
    expect(seededApplications.filter((application) => application.appliedDate)
      .every((application) => {
        const days = Math.floor((Date.now() - application.appliedDate.getTime()) / (24 * 60 * 60 * 1000));
        return days >= 1 && days <= 40;
      })).toBe(true);
    expect(seededApplications.filter((application) => application.followUpDate < new Date()))
      .toHaveLength(2);
    expect(await User.exists({ _id: otherUser._id })).toBeTruthy();
    expect(await Application.exists({ _id: otherApplication._id, user: otherUser._id })).toBeTruthy();

    const rerun = runSeed();
    expect(rerun.status).toBe(0);
    const rerunUser = await User.findOne({ email: demoEmail });
    expect(rerunUser).not.toBeNull();
    expect(await Application.countDocuments({ user: rerunUser._id })).toBe(12);
    expect(await User.exists({ _id: otherUser._id })).toBeTruthy();
    expect(await Application.exists({ _id: otherApplication._id, user: otherUser._id })).toBeTruthy();
  });

  it('refuses production before attempting a connection', () => {
    const result = runSeed('production');
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Refusing to seed demo data in production.');
    expect(result.stderr).not.toContain('Failed to seed demo data:');
  });
});
