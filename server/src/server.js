import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureSeedData } from './services/seedService.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    await ensureSeedData();

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`TaskFlow API server listening on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('Shutting down server...');
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start TaskFlow server:', err.message);
    process.exit(1);
  }
}

startServer();
