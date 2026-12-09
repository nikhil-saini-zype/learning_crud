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

export enum SystemRoleEnum {
    USER = 'USER',
    SUPER_ADMIN = 'SUPER_ADMIN'
}

export enum OrgRoleEnum {
    OWNER = 'OWNER',
    ADMIN = 'ADMIN',
    RESPONDER = 'RESPONDER',
    VIEWER = 'VIEWER'
}

export enum IncidentEventTypeEnum {
    TRIGGERED = 'TRIGGERED',
    DEDUPLICATED = 'DEDUPLICATED',
    ACKNOWLEDGED = 'ACKNOWLEDGED',
    ESCALATED = 'ESCALATED',
    COMMENT = 'COMMENT',
    STATUS_CHANGE = 'STATUS_CHANGE',
    RUNBOOK_EXECUTED = 'RUNBOOK_EXECUTED',
    MITIGATED = 'MITIGATED',
    RESOLVED = 'RESOLVED'
}

export enum SeverityEnum {
    SEV1 = 'SEV1',
    SEV2 = 'SEV2',
    SEV3 = 'SEV3',
    SEV4 = 'SEV4'
}

export enum RunbookStepTypeEnum {
    HTTP_CHECK = 'HTTP_CHECK',
    SHELL_COMMAND = 'SHELL_COMMAND',
    MANUAL_APPROVAL = 'MANUAL_APPROVAL'
}

export enum AlertSourcesEnum {
    DATADOG = 'DATADOG',
    SENTRY = 'SENTRY'
}

export enum ErrorCodeEnum {
    AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
    ACCESS_DENIED = 'ACCESS_DENIED',
    EMAIL_VALIDATION_FAILED = 'EMAIL_VALIDATION_FAILED',
    USER_NOT_FOUND = 'USER_NOT_FOUND',
    INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
    INPUT_VALIDATION_FAILED = 'INPUT_VALIDATION_FAILED'
}