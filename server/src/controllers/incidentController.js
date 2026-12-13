const Incident = require('../models/Incident');

const getIncidents = async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (req.query.status && ['OPEN', 'RESOLVED'].includes(req.query.status.toUpperCase())) {
      filter.status = req.query.status.toUpperCase();
    }

    const incidents = await Incident.find(filter)
      .populate('serviceId', 'name url status')
      .sort({ startedAt: -1 });

    return res.status(200).json({ incidents });
  } catch (err) {
    return next(err);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    if (typeof req.body.resolutionNotes === 'string') {
      incident.resolutionNotes = req.body.resolutionNotes;
    }

    if (req.body.status === 'RESOLVED' && incident.status !== 'RESOLVED') {
      const now = new Date();
      incident.status = 'RESOLVED';
      incident.resolvedAt = now;
      incident.durationSeconds = Math.max(
        1,
        Math.round((now.getTime() - incident.startedAt.getTime()) / 1000)
      );
    }

    await incident.save();
    await incident.populate('serviceId', 'name url status');
    return res.status(200).json({ incident });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getIncidents, updateIncident };
