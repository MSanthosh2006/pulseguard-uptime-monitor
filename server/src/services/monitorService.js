const axios = require('axios');
const cron = require('node-cron');
const Service = require('../models/Service');
const PingLog = require('../models/PingLog');
const Incident = require('../models/Incident');

const PING_TIMEOUT_MS = 5000;

/**
 * Executes a single HTTP check against a monitored service,
 * stores a PingLog, updates service status, and manages Incident lifecycle.
 */
const checkService = async (service) => {
  const start = Date.now();
  let statusCode = null;
  let isUp = false;
  let errorMessage = '';

  try {
    const response = await axios({
      method: service.method || 'GET',
      url: service.url,
      timeout: PING_TIMEOUT_MS,
      validateStatus: () => true, // handle non-2xx statuses without throwing
    });
    statusCode = response.status;
    isUp = statusCode === service.expectedStatus;
    if (!isUp) {
      errorMessage = `Expected HTTP ${service.expectedStatus}, received ${statusCode}`;
    }
  } catch (err) {
    isUp = false;
    errorMessage = err.code === 'ECONNABORTED'
      ? `Request timed out after ${PING_TIMEOUT_MS}ms`
      : err.message || 'Network error';
  }

  const responseTimeMs = Date.now() - start;
  const checkedAt = new Date();

  const log = await PingLog.create({
    serviceId: service._id,
    statusCode,
    responseTimeMs,
    isUp,
    errorMessage,
    checkedAt,
  });

  service.status = isUp ? 'UP' : 'DOWN';
  service.lastCheckedAt = checkedAt;
  service.lastResponseTimeMs = responseTimeMs;
  await service.save();

  // Manage automated incident opening and resolution
  const openIncident = await Incident.findOne({
    serviceId: service._id,
    status: 'OPEN',
  });

  if (!isUp && !openIncident) {
    await Incident.create({
      serviceId: service._id,
      userId: service.userId,
      status: 'OPEN',
      startedAt: checkedAt,
      cause: errorMessage || 'Service failed health check',
    });
  } else if (isUp && openIncident) {
    const durationSeconds = Math.max(
      1,
      Math.round((checkedAt.getTime() - openIncident.startedAt.getTime()) / 1000)
    );
    openIncident.status = 'RESOLVED';
    openIncident.resolvedAt = checkedAt;
    openIncident.durationSeconds = durationSeconds;
    await openIncident.save();
  }

  return { log, service };
};

/**
 * Runs every minute and pings active services whose interval has elapsed.
 */
const startScheduler = () => {
  const task = cron.schedule('* * * * *', async () => {
    try {
      const now = Date.now();
      const activeServices = await Service.find({ isActive: true });

      const dueServices = activeServices.filter((svc) => {
        if (!svc.lastCheckedAt) return true;
        const elapsedMs = now - svc.lastCheckedAt.getTime();
        return elapsedMs >= svc.intervalMinutes * 60 * 1000;
      });

      await Promise.allSettled(dueServices.map((svc) => checkService(svc)));
    } catch (err) {
      console.error('Scheduler error:', err.message);
    }
  });

  console.log('Monitoring scheduler started (1-minute tick)');
  return task;
};

module.exports = { checkService, startScheduler };
