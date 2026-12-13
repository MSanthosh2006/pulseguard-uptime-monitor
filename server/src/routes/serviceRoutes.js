const express = require('express');
const { z } = require('zod');
const serviceController = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const httpUrlSchema = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine((val) => {
    if (!(val.startsWith('http://') || val.startsWith('https://'))) {
      return false;
    }
    try {
      const url = new URL(val);
      const hostname = url.hostname;
      return hostname === 'localhost' || hostname.includes('.');
    } catch {
      return false;
    }
  }, 'URL must have a valid hostname (e.g. example.com or localhost)')
  .refine(
    (val) => val.startsWith('http://') || val.startsWith('https://'),
    'URL must start with http:// or https://'
  );

const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Service name is required').max(100),
  url: httpUrlSchema,
  method: z.enum(['GET', 'HEAD']).optional().default('GET'),
  intervalMinutes: z.coerce.number().int().min(1).max(60).optional().default(5),
  expectedStatus: z.coerce.number().int().min(100).max(599).optional().default(200),
});

const updateServiceSchema = createServiceSchema.partial().extend({
  isActive: z.boolean().optional(),
});

router.use(authMiddleware);

router.get('/', serviceController.getServices);
router.post('/', validate(createServiceSchema), serviceController.createService);
router.get('/:id', serviceController.getServiceById);
router.put('/:id', validate(updateServiceSchema), serviceController.updateService);
router.delete('/:id', serviceController.deleteService);
router.post('/:id/check', serviceController.triggerCheck);
router.get('/:id/logs', serviceController.getServiceLogs);

module.exports = router;
