const { beforeAll, describe, expect, it } = require('@jest/globals');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const { registerAndLogin } = require('./helpers');

let app;

beforeAll(() => {
  app = require('../src/app');
});

describe('authentication API', () => {
  it('registers a user, returns a token, and stores only a password hash', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'A User',
      email: 'register@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      user: { name: 'A User', email: 'register@example.com' },
    });
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const user = await User.findOne({ email: 'register@example.com' }).select('+passwordHash');
    expect(user).not.toBeNull();
    expect(user.passwordHash).not.toBe('Password123');
    expect(await user.comparePassword('Password123')).toBe(true);
  });

  it('rejects duplicate email with a validation response', async () => {
    await registerAndLogin(app, { email: 'duplicate@example.com' });
    const response = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: 'duplicate@example.com',
      password: 'Password123',
    });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ success: false, message: 'Email already registered' });
    expect(await User.countDocuments({ email: 'duplicate@example.com' })).toBe(1);
  });

  it.each([
    [{ name: 'A User', email: 'not-an-email', password: 'Password123' }],
    [{ name: 'A User', email: 'valid@example.com', password: 'short1' }],
    [{ name: 'A User', email: 'long@example.com', password: `A1${'é'.repeat(36)}` }],
  ])('rejects invalid registration input with a structured 400', async (body) => {
    const response = await request(app).post('/api/auth/register').send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ success: false, message: 'Validation failed' });
    expect(response.body.errors).toEqual(expect.any(Array));
    expect(await User.countDocuments()).toBe(0);
  });

  it('logs in with valid credentials', async () => {
    const { credentials } = await registerAndLogin(app, { email: 'login@example.com' });
    const response = await request(app).post('/api/auth/login').send({
      email: credentials.email,
      password: credentials.password,
    });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      user: { email: credentials.email },
    });
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('uses the same 401 message for a wrong password and an unknown email', async () => {
    await registerAndLogin(app, { email: 'credentials@example.com' });
    const wrongPassword = await request(app).post('/api/auth/login').send({
      email: 'credentials@example.com',
      password: 'WrongPassword1',
    });
    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'missing@example.com',
      password: 'WrongPassword1',
    });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual({
      success: false,
      message: 'Invalid email or password',
    });
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('rejects a missing token on /me', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      success: false,
      message: 'Not authorized, no token provided',
    });
  });

  it('rejects a malformed token on /me', async () => {
    const response = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ success: false, message: 'Invalid token' });
  });

  it('rejects an expired token on /me', async () => {
    const { user } = await registerAndLogin(app);
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: -1,
    });
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      success: false,
      message: 'Token expired, please log in again',
    });
  });

  it('accepts a valid token on /me', async () => {
    const { token, user } = await registerAndLogin(app);
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      user: { id: user._id.toString(), name: user.name, email: user.email },
    });
  });
});
