const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

let server;

async function start() {
  try {
    await connectDB();
    server = app.listen(env.PORT, () => {
      console.log(`JobTrail API listening on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

function shutdown(reason, err) {
  console.error(`${reason}:`, err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
}

process.on('unhandledRejection', (err) => shutdown('Unhandled rejection', err));
process.on('uncaughtException', (err) => shutdown('Uncaught exception', err));

start();
