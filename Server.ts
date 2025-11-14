import app from './App';
import { connectCalendarDB, connectAuthDB, closeConnections } from './config/database';
import { Logger } from './utils/logger';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to databases
    await connectCalendarDB();
    await connectAuthDB();

    // Start server
    const server = app.listen(PORT, () => {
      Logger.info(`🚀 Server running on port ${PORT}`);
      Logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      Logger.info('Received shutdown signal, closing connections...');
      
      server.close(async () => {
        Logger.info('HTTP server closed');
        await closeConnections();
        process.exit(0);
      });

      // Force close after 10s
      setTimeout(() => {
        Logger.error('Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    Logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();