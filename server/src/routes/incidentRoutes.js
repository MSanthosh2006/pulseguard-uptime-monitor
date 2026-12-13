const express = require('express');
const { z } = require('zod');
const incidentController = require('../controllers/incidentController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const updateIncidentSchema = z.object({
  resolutionNotes: z.string().max(2000).optional(),
  status: z.enum(['OPEN', 'RESOLVED']).optional(),
});

router.use(authMiddleware);

router.get('/', incidentController.getIncidents);
router.patch('/:id', validate(updateIncidentSchema), incidentController.updateIncident);

module.exports = router;
