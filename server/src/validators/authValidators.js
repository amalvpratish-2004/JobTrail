const { z } = require('zod');

const emailSchema = z
  .string({ required_error: 'Email is required', invalid_type_error: 'Email must be text' })
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .email('Enter a valid email address');

const isPasswordWithinBcryptLimit = (password) => Buffer.byteLength(password, 'utf8') <= 72;

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required', invalid_type_error: 'Name must be text' })
    .trim()
    .min(2, 'Name must be 2-50 characters')
    .max(50, 'Name must be 2-50 characters'),
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number')
    .refine(
      isPasswordWithinBcryptLimit,
      'Password must be no more than 72 bytes when encoded as UTF-8',
    ),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
    .min(1, 'Password is required')
    .refine(
      isPasswordWithinBcryptLimit,
      'Password must be no more than 72 bytes when encoded as UTF-8',
    ),
});

module.exports = { registerSchema, loginSchema };
