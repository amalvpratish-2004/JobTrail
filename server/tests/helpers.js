const request = require('supertest');
const User = require('../src/models/User');

async function registerAndLogin(app, overrides = {}) {
  const credentials = {
    name: overrides.name || 'Test User',
    email: overrides.email || `user-${Date.now()}-${Math.random()}@example.com`,
    password: overrides.password || 'Password123',
  };
  const response = await request(app).post('/api/auth/register').send(credentials);
  if (response.status !== 201) {
    throw new Error(`Registration failed: ${response.status} ${JSON.stringify(response.body)}`);
  }
  const user = await User.findOne({ email: credentials.email }).select('+passwordHash');
  return { token: response.body.token, user, credentials };
}

module.exports = { registerAndLogin };
