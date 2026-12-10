import crypto from 'crypto';
import { FastifyReply, FastifyRequest } from 'fastify';
import { SystemRoleEnum, TUser } from '../types/common.js';
import { unauthorizedErrorResponse } from './commonResponses.js';
import { AuthRepoProvider } from '../data/factories/AuthRepoProvider.js';

export async function authenticateUserMiddleware(request: FastifyRequest, reply: FastifyReply) {
    try {
        const authRepo = AuthRepoProvider.getAuthRepo();
        const authHeader = request.headers['authorization'];

        if(!authHeader || !authHeader.startsWith('Bearer ')) {
            request.log.error('Auth header not present');
            
        }
        
        // token = request.server.decryptSessionToken(token);
        // const user = await authRepo.getActiveUserByRefreshToken(token);
        const user: TUser = {
            id: crypto.randomUUID(),
            name: 'Platform Super Admin',
            email: 'superadmin@platform.dev',
            passwordHash: 'SuperSecret123!',
            systemRole: SystemRoleEnum.SUPER_ADMIN,
            isActive: true,
            createdAt: '',
            updatedAt: ''
        };

        request.curUser = user;
        request.log = request.log.child({ userId: user.id, path: request.routeOptions.url!, url: request.url });
    } catch(error) {
        request.log.error(error, 'Unexpected error occurred in authenticate user middleware.');
        return reply.status(401).send(unauthorizedErrorResponse);
    }
};