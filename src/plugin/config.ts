import fp from 'fastify-plugin';
import { Ajv } from 'ajv';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { Type, Static } from 'typebox';
import type { Redis }  from 'ioredis';

const ajv = new Ajv({
    allErrors: true,
    removeAdditional: true,
    useDefaults: true,
    coerceTypes: true,
    allowUnionTypes: true
});

const ConfigSchema = Type.Object(
    {
        PORT: Type.String(),
        HOST: Type.String(),
        NODE_ENV: Type.String(),
        REDIS_HOST: Type.String(),
        REDIS_PORT: Type.String(),
        REDIS_PASSWORD: Type.String()
    },
    {
        additionalProperties: false
    }
)
type TCongigSchema = Static<typeof ConfigSchema>;

const validate = ajv.compile(ConfigSchema);
const valid = validate(process.env);

if(!valid) throw new Error(`Config Validation failed - ${JSON.stringify(validate.errors, null, 2)}`);

export const processConfig: TCongigSchema = Object.assign({}, process.env) as TCongigSchema;

const configPlugin: FastifyPluginAsync = async (server: FastifyInstance) => {
    server.decorate('config', processConfig)
}

declare module 'fastify' {
    interface FastifyInstance {
        config: TCongigSchema;
        redis: Redis;
    }
}

export default fp(configPlugin);