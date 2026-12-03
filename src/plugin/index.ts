import { FastifyInstance } from "fastify";
import cors from '@fastify/cors';
import mainRouter from "../router.js";
import configPlugin, { processConfig } from './config.js';
import reportWorkerPlugin from "./reportWorkerPlugin.js";
import bullBoardPlugin from "./bullBoard.js";
import { NodeEnvEnum } from "../types/common.js";

const corsWhiteList = [
    'https://localhost:3000'
]

const registerPlugins = async (server: FastifyInstance) => {
    server.log.debug('Starting plugin registration');
    try {
        await server.register(configPlugin);
        server.log.debug('Registered config plugin');

        await server.register(reportWorkerPlugin);
        server.log.debug('Registed report job queue plugin');

        await server.register(cors, {
            origin: corsWhiteList,
            credentials: true
        });

        await server.register(mainRouter);

        if(server.config.NODE_ENV !== NodeEnvEnum.PRODUCTION) {
            await server.register(bullBoardPlugin);
        }
    } catch (error) {
        server.log.error(error, 'Failed to register plugins. Stopping the server.');

        await server.close();
        process.exit(1);
    }
};

export const redisConfig = {
  host : processConfig.REDIS_HOST || 'redis',
  port : Number(processConfig.REDIS_PORT),
  password : processConfig.REDIS_PASSWORD
}

export default registerPlugins;