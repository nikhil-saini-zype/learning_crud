import { FastifyReply, FastifyRequest } from 'fastify';
import { appLogger } from '../logger.js';
import { constants as httpConstants } from 'http2';
import { AuthRepoProvider } from '../data/factories/AuthRepoProvider.js';

export const adminActivityAlertMiddleware = async (
    request: FastifyRequest,
    reply: FastifyReply
): Promise<void> => {
    try {
        if(reply.statusCode != httpConstants.HTTP_STATUS_OK) {
            return;
        }

        const performedBy = request.curUser?.email;

        let message = '';
        let actionType = '';
        let impactedAppName = '';

        const url = request.url.split('?')[0];
        const method = request.method;
        const routeKey = `${method}:${url}`;

        switch(routeKey) {
            case '':
                break;
            default:
                return;
        }

        const authRepo = AuthRepoProvider.getAuthRepo();
        
    } catch(error) {
        appLogger.error(error, 'Unexpected error in adminActivityAlertMiddleware');
    }
};