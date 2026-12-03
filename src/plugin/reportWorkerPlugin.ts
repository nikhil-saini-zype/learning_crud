import fp from 'fastify-plugin';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ReportJobQueue } from '../infra/job/ReportJobQueue.js';

const reportWorkerPlugin: FastifyPluginAsync = async (server: FastifyInstance) => {
    const reportJobQueue = new ReportJobQueue();

    server.decorate('reportJobQueue', reportJobQueue);
    server.log.info('Report job queue started.');

    server.addHook('onClose', async (instance) => {
        instance.log.info('Closing report job queue.');
        await instance.reportJobQueue.close();
    });
};

declare module 'fastify' {
    interface FastifyInstance {
        reportJobQueue: ReportJobQueue;
    }
}

export default fp(reportWorkerPlugin);