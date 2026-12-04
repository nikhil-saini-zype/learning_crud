import { FastifyInstance, FastifyPluginAsync, FastifyError } from 'fastify';
import { constants as httpConstants } from 'http2';
import { healthRouter } from './healthRoutes.js';
import { StatusEnum, ErrorCodeEnum } from './types/common.js';

const mainRouter: FastifyPluginAsync = async (server: FastifyInstance) => {
    server.register(healthRouter, { prefix: '/' });

    server.setErrorHandler((error: FastifyError, request, reply) => {
        const inputValidationError = error.code === 'FST_ERR_VALIDATION';

        if(inputValidationError) {
            request.log.warn({ error, reqId: request.id }, 'FST_ERR_VALIDATION Request validation failed');
        } else {
            request.log.error(error, 'Error occurred in fastify error handler');
        }

        const errorResponse = {
            status: StatusEnum.FAILURE,
            error: {
                code: inputValidationError ? ErrorCodeEnum.INPUT_VALIDATION_FAILED : ErrorCodeEnum.INTERNAL_SERVER_ERROR,
                message: inputValidationError ? error.message || `Input validation failed` : error.message || `Unknown error occurred`,
            },
        };

        const httpResponseCode: number = inputValidationError
            ? httpConstants.HTTP_STATUS_BAD_REQUEST
            : httpConstants.HTTP_STATUS_INTERNAL_SERVER_ERROR;

        return reply.status(httpResponseCode).send(errorResponse);
    })
};

export default mainRouter;