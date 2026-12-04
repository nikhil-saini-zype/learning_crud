import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import { initializeDatabases } from '../data/initializeDatabases.js';

const dbConnector = async (server: FastifyInstance) => {
    try {
        await initializeDatabases(server);
    } catch(error) {
        server.log.error(error, 'Error in dbConnector plugin');
        throw error;
    }
};

export default fp(dbConnector);