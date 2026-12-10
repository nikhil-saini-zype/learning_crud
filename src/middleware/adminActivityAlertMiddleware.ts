import { FastifyReply, FastifyRequest } from 'fastify';
import { appLogger } from '../logger.js';
import { constants as httpConstants } from 'http2';
import { MongoDbRepoProvider } from '../data/factories/MongoDbRepoProvider.js';
import { TSuperAdminAlert } from '../apps/admin/admin.types.js';

export const adminActivityAlertMiddleware = async (
    request: FastifyRequest,
    reply: FastifyReply
): Promise<void> => {
    try {
        if(reply.statusCode != httpConstants.HTTP_STATUS_OK) {
            return;
        }

        const actorUserEmail = request.curUser?.email;
        const actorSystemRole = request.curUser?.systemRole;
        const ip = request.ip;
        const orgId: number | null = null;

        let eventType = '';
        let severity = '';
        let targetResource = {
            type: '',
            id: ''
        };
        let summary = '';
        let diff = {
            before: '',
            after: ''
        }

        const url = request.url.split('?')[0];
        const method = request.method;
        const routeKey = `${method}:${url}`;

        switch(routeKey) {
            case '':
                break;
            default:
                return;
        }

        if(!summary || summary.trim() === '') {
            return;
        }

        const mongoDbRepo = MongoDbRepoProvider.getMongoDbRepo();
        await mongoDbRepo.createSuperAdminAlert({
            eventType,
            severity,
            actorUserEmail,
            actorSystemRole,
            orgId,
            targetResource,
            summary,
            diff,
            ip
        } as TSuperAdminAlert);
    } catch(error) {
        appLogger.error(error, 'Unexpected error in adminActivityAlertMiddleware');
    }
};