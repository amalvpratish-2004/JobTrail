const express = require('express');
const {
  createApplication,
  listApplications,
  getStats,
  getApplication,
  updateApplication,
  changeApplicationStatus,
  deleteApplication,
} = require('../controllers/applicationController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createApplicationSchema,
  updateApplicationSchema,
  changeApplicationStatusSchema,
  listApplicationsQuerySchema,
  applicationIdParamsSchema,
} = require('../validators/applicationValidators');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(createApplicationSchema), createApplication);
router.get('/', validate(listApplicationsQuerySchema, 'query'), listApplications);
router.get('/stats', getStats);
router.get('/:id', validate(applicationIdParamsSchema, 'params'), getApplication);
router.put(
  '/:id',
  validate(applicationIdParamsSchema, 'params'),
  validate(updateApplicationSchema),
  updateApplication,
);
router.patch(
  '/:id/status',
  validate(applicationIdParamsSchema, 'params'),
  validate(changeApplicationStatusSchema),
  changeApplicationStatus,
);
router.delete('/:id', validate(applicationIdParamsSchema, 'params'), deleteApplication);

module.exports = router;
