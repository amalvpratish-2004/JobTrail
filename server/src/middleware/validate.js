const ApiError = require('../utils/ApiError');

// Validates req[source] with a Zod schema. On success, replaces req[source]
// with the parsed data, so unknown keys are stripped.
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new ApiError(400, 'Validation failed', errors));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
