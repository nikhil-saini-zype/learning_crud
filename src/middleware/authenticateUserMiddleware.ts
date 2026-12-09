import { FastifyReply, FastifyRequest } from 'fastify';
import { unauthorizedErrorResponse } from './commonResponses.js';
import { AuthRepoProvider } from '../data/factories/AuthRepoProvider.js';

export async function authenticateUserMiddleware(request: FastifyRequest, reply: FastifyReply) {
    try {
        const authRepo = AuthRepoProvider.getAuthRepo();
        const authHeader = request.headers['authorization'];
        
        token = request.server.decryptSessionToken(token);
        const user = await authRepo.getActiveUserByRefreshToken(token);

        request.curUser = user;
        request.log = request.log.child({ userId: user.id, path: request.routeOptions.url!, url: request.url });
    } catch(error) {
        request.log.error('Unexpected error occurred in authenticate user middleware.');
        return reply.status(401).send(unauthorizedErrorResponse);
    }
};