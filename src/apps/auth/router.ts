import { FastifyInstance, FastifyPluginAsync, HTTPMethods, RouteOptions } from 'fastify';
import { listUsers } from './handlers/ListUsersHandler.js';
import { authenticateUserMiddleware } from '../../middleware/authenticateUserMiddleware.js';

const authRoutes: RouteOptions[] = [
    {
        method: 'GET' as HTTPMethods,
        url: '/',
        schema: {

        },
        preHandler: [authenticateUserMiddleware],
        handler: listUsers
    }
];

export const authRouter: FastifyPluginAsync = async (server: FastifyInstance) => {
    authRoutes.forEach((route: RouteOptions) => {
        server.route(route);
    });
};