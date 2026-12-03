import { Type, Static } from 'typebox';

export const Any = Type.Any();
export type TAny = Static<typeof Any>;

export enum NodeEnvEnum {
    DEVELOPMENT = 'development',
    STAGING = 'staging',
    PRODUCTION = 'production'
}

export enum StatusEnum {
    SUCCESS = 'SUCCESS',
    FAILURE = 'FAILURE'
}

export enum ErrorCodeEnum {
    AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
    ACCESS_DENIED = 'ACCESS_DENIED',
    EMAIL_VALIDATION_FAILED = 'EMAIL_VALIDATION_FAILED',
    USER_NOT_FOUND = 'USER_NOT_FOUND',
    INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
    INPUT_VALIDATION_FAILED = 'INPUT_VALIDATION_FAILED'
}