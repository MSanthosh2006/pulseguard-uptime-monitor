const Service = require('../models/Service');
const PingLog = require('../models/PingLog');
const Incident = require('../models/Incident');
const { checkService } = require('../services/monitorService');

const calculateUptime = async (serviceId) => {
  const [total, upCount] = await Promise.all([
    PingLog.countDocuments({ serviceId }),
    PingLog.countDocuments({ serviceId, isUp: true }),
  ]);
  if (total === 0) return null;
  return Number(((upCount / total) * 100).toFixed(2));
};

const getServices = async (req, res, next) => {
  try {
    const services = await Service.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const enriched = await Promise.all(
      services.map(async (svc) => {
        const uptimePercent = await calculateUptime(svc._id);
        return { ...svc.toObject(), uptimePercent };
      })
    );

    const openIncidents = await Incident.countDocuments({
      userId: req.user.id,
      status: 'OPEN',
    });

    const upCount = enriched.filter((s) => s.status === 'UP').length;
    const latencies = enriched
      .map((s) => s.lastResponseTimeMs)
      .filter((v) => typeof v === 'number');
    const avgLatencyMs = latencies.length
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

    return res.status(200).json({
      summary: {
        totalServices: enriched.length,
        servicesUp: upCount,
        openIncidents,
        avgLatencyMs,
      },
      services: enriched,
    });
  } catch (err) {
    return next(err);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, userId: req.user.id });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    const uptimePercent = await calculateUptime(service._id);
    return res.status(200).json({
      service: { ...service.toObject(), uptimePercent },
    });
  } catch (err) {
    return next(err);
  }
};

const createService = async (req, res, next) => {
  try {
    const service = await Service.create({
      ...req.body,
      userId: req.user.id,
    });
    // Run an immediate initial check so the dashboard has live data right away
    const { log } = await checkService(service);
    const uptimePercent = await calculateUptime(service._id);
    return res.status(201).json({
      service: { ...service.toObject(), uptimePercent },
      initialCheck: log,
    });
  } catch (err) {
    return next(err);
  }
};

const updateService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return res.status(200).json({ service });
  } catch (err) {
    return next(err);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    await Promise.all([
      PingLog.deleteMany({ serviceId: service._id }),
      Incident.deleteMany({ serviceId: service._id }),
    ]);
    return res.status(200).json({ message: 'Service and related logs deleted' });
  } catch (err) {
    return next(err);
  }
};

const triggerCheck = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, userId: req.user.id });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    const { log } = await checkService(service);
    const uptimePercent = await calculateUptime(service._id);
    return res.status(200).json({
      service: { ...service.toObject(), uptimePercent },
      log,
    });
  } catch (err) {
    return next(err);
  }
};

const getServiceLogs = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, userId: req.user.id });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    const limit = Math.min(Number(req.query.limit) || 40, 100);
    const logs = await PingLog.find({ serviceId: service._id })
      .sort({ checkedAt: -1 })
      .limit(limit);
    return res.status(200).json({ logs });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  triggerCheck,
  getServiceLogs,
};
