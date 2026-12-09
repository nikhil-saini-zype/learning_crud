import { Db } from 'mongodb';
import mongoose from 'mongoose';
import type { FastifyInstance } from 'fastify';
import { NodeEnvEnum } from '../types/common.js';
import { PrismaClient } from './models/prisma/generated/prisma-client-auth/index.js';
import { redisConfig } from '../plugin/index.js';
import { cacheService } from '../infra/cache/CacheService.js';

let dashboardDB: Db | null = null;
let authPostgresPrismaClient: PrismaClient | null = null;
let dashboardDBName: string;

export async function initializeDatabases(server: FastifyInstance): Promise<void> {
    if(!server) {
        throw new Error('Server is not initialized.');
    }

    const prismaLogs: ('query' | 'info' | 'warn' | 'error')[] =
        server.config.NODE_ENV === NodeEnvEnum.DEVELOPMENT
        ? ['query', 'error', 'warn', 'info']
        : ['error', 'warn'];
    if(!authPostgresPrismaClient) {
        authPostgresPrismaClient = new PrismaClient({
            log: prismaLogs,
        });
    }

    try {
        await authPostgresPrismaClient.$connect();
        server.log.info('Prisma connected.');

        dashboardDBName = server.config.MONGODB_NAME;
        await mongoose.connect(server.config.MONGODB_URL, {
            dbName: dashboardDBName
        });
        server.log.info('MongoDb server connected.');

        mongoose.connection.db!;
    } catch(error) {
        server.log.error(error, 'Error in initialize database function.');
        throw error;
    }

    try {
        server.log.info(redisConfig, 'Redis config.');
        await cacheService.connect(redisConfig);
    } catch(error) {
        server.log.warn(error, 'Redis connection failed, Continuing without cache.');
    }
}

export function closeDatabases(server: FastifyInstance): void {
    try {
        mongoose.disconnect();

        if(authPostgresPrismaClient) {
            authPostgresPrismaClient.$disconnect();
        }

        server.log.info('Databse connections closed.');
    } catch(error) {
        server.log.error(error, 'Error while closing databases.');
    }
}

export function getDashboardDatabase(): Db {
    if(!dashboardDB) {
        throw new Error('Dashboard database is not initialized.');
    }
    return dashboardDB;
}

export function getAuthPostgresPrismaClient(): PrismaClient {
    if(!authPostgresPrismaClient) {
        throw new Error('Auth postgres database is not initialized.');
    }
    return authPostgresPrismaClient;
}