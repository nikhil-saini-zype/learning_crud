import 'dotenv/config';
import { buildServer } from './server.js';
import { appLogger } from './logger.js';
import { closeDatabases } from './data/initializeDatabases.js';

async function startServer() {
    const server = await buildServer();

    const host = String(server.config.HOST);
    const port = Number(server.config.PORT);

    server.listen({ port, host }, (err: Error | null) => {
        if(err) {
            server.log.error(err);
            process.exit(1);
        } else {
            server.log.info(`Server Started at ${host}:${port}.`);
        }
    });

    ['SIGINT', 'SIGTERM'].forEach((signal) => {
        process.on(signal, async () => {
            server.log.info({ signal }, `Received ${signal}, shutting down gracefully.`);
            try {
                await server.close();
                closeDatabases(server);
                server.log.info('Server closed successfully.');
                process.exit(0);
            } catch(error) {
                server.log.error(error, 'Error during server shutdown.');
                process.exit(1);
            }
        });
    });
}

startServer().catch((error: unknown) => {
    appLogger.error({ error }, 'Failed to start server.');
    process.exit(1);
})