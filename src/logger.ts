import pino, { LoggerOptions } from 'pino';

const valuesToBeRedactInLogs = [
    'clientId',
    'dob',
    'email',
    'hashPassword',
    'password',
    'newPassword',
    'phoneNumber'
]

export const loggerConfig: LoggerOptions = {
    level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
    base: undefined,
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
        paths: valuesToBeRedactInLogs,
        censor: '**********'
    }
};

export const appLogger = pino(
    loggerConfig,
    // pino.destination('./logs/app.log')
);