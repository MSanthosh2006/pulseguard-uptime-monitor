require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { startScheduler } = require('./services/monitorService');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    startScheduler();
    app.listen(PORT, () => {
      console.log(`PulseGuard server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
