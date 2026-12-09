import { FastifyReply, FastifyRequest } from 'fastify';
import { appLogger } from '../logger.js';
import { TAny, TUser } from '../types/common.js';

export const auditTrailMiddleware = async (
    request: FastifyRequest,
    reply: FastifyReply
): Promise<void> => {
    try {
        if(request.url === '/health') return;

        const user = request.curUser || {} as TUser;
        const contentType = request.headers['content-type'] || '';
        const updateObject: TAny = contentType.includes('application/json') ? request.body : {};

        if(updateObject?.passwordHash) {
            updateObject.passwordHash = '**********';
        }
        
    } catch(error) {
        appLogger.error(error, 'Unexpected error occured in auditTrailMiddleware.');
    }
};