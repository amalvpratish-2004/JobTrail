const { z } = require('zod');

const statuses = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const sortValues = [
  'createdAt_desc',
  'createdAt_asc',
  'appliedDate_desc',
  'appliedDate_asc',
  'company_asc',
  'company_desc',
];

const httpUrl = z
  .string()
  .trim()
  .url('Job URL must be a valid URL')
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Job URL must use HTTP or HTTPS');

const jobUrlSchema = z.union([z.literal(''), httpUrl]).optional();
const dateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Date must be a valid date')
  .optional();

const applicationFields = {
  company: z
    .string({ required_error: 'Company is required', invalid_type_error: 'Company must be text' })
    .trim()
    .min(1, 'Company is required')
    .max(100, 'Company must be at most 100 characters'),
  role: z
    .string({ required_error: 'Role is required', invalid_type_error: 'Role must be text' })
    .trim()
    .min(1, 'Role is required')
    .max(100, 'Role must be at most 100 characters'),
  status: z.enum(statuses).optional(),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').optional(),
  jobUrl: jobUrlSchema,
  salary: z.number().min(0, 'Salary must be at least 0').optional(),
  appliedDate: dateSchema,
  followUpDate: dateSchema,
  notes: z.string().trim().max(1000, 'Notes must be at most 1000 characters').optional(),
};

const createApplicationSchema = z.object(applicationFields);

const clearableUpdateFields = {
  location: z.union([applicationFields.location, z.literal(''), z.null()]),
  jobUrl: z.union([applicationFields.jobUrl, z.null()]),
  salary: z.union([applicationFields.salary, z.null()]),
  appliedDate: z.union([applicationFields.appliedDate, z.null()]),
  followUpDate: z.union([applicationFields.followUpDate, z.null()]),
  notes: z.union([applicationFields.notes, z.literal(''), z.null()]),
};

const updateApplicationSchema = z
  .object({
    ...applicationFields,
    ...clearableUpdateFields,
    company: applicationFields.company.optional(),
    role: applicationFields.role.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'At least one field must be provided');

const changeApplicationStatusSchema = z.object({
  status: z.enum(statuses, {
    required_error: 'Status is required',
    invalid_type_error: 'Status is invalid',
  }),
});

const listApplicationsQuerySchema = z.object({
  status: z.enum(statuses).optional(),
  search: z.string().trim().max(100, 'Search must be at most 100 characters').optional(),
  sort: z.enum(sortValues).default('createdAt_desc'),
  page: z.coerce.number().int().min(1, 'Page must be a positive integer').default(1),
  limit: z.coerce
    .number()
    .int()
    .transform((value) => Math.min(50, Math.max(1, value)))
    .default(10),
});

const applicationIdParamsSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Id must be a valid ObjectId'),
});

module.exports = {
  createApplicationSchema,
  updateApplicationSchema,
  changeApplicationStatusSchema,
  listApplicationsQuerySchema,
  applicationIdParamsSchema,
};
