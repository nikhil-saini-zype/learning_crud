import crypto from 'crypto';
import fp from 'fastify-plugin';
import { appLogger } from '../logger.js';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

const base64UrlEncode = (buffer: Buffer): string =>
    buffer.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

const base64UrlDecode = (str: string): Buffer => 
    Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

const encrypt = (data: string, secret: string): string => {
    try {
        const iv = crypto.randomBytes(IV_LENGTH);
        const key = crypto.createHash('sha256').update(secret).digest();

        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

        let encrypted = cipher.update(data, 'utf8');
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        const authTag = cipher.getAuthTag();

        const encryptedToken = `${base64UrlEncode(iv)}.${base64UrlEncode(authTag)}.${base64UrlEncode(encrypted)}`;
        return encryptedToken;
    } catch(error) {
        appLogger.error(error, 'Encryption failed');
        throw new Error('Invalid token data');
    }
};

const decrypt = (token: string, secret: string): string => {
    try {
        const [ivBase64, authTagBase64, encryptedBase64] = token.split('.');
        const iv = base64UrlDecode(ivBase64);
        const authTag = base64UrlDecode(authTagBase64);
        const encrypted = base64UrlDecode(encryptedBase64);

        const key = crypto.createHash('sha256').update(secret).digest();
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);

        let decrypted = decipher.update(encrypted, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch(error) {
        appLogger.error(error, 'Decryption failed');
        throw new Error('Invalid token');
    }
};

const generateEncryptedToken = (email: string, secret: string): string => {
    const payload = JSON.stringify({ email, timestamp: Date.now() });
    return encrypt(payload, secret);
};

const decryptEncryptedToken = (token: string, secret: string): { email: string; timestamp: number } => {
    const decrypted = decrypt(token, secret);
    const parsed = JSON.parse(decrypted);

    if(!parsed.email || !parsed.timestamp) {
        throw new Error('Invalid decrypted payload structure');
    }

    return parsed;
};

const cryptoPlugin: FastifyPluginAsync = async (server: FastifyInstance) => {
    server.decorate('encryptSessionId', (sessionId: string) => encrypt(sessionId, server.config.ENCRYPTION_SECRET));
    server.decorate('decryptSessionToken', (token: string) => decrypt(token, server.config.ENCRYPTION_SECRET));

    server.decorate('generateEncryptedToken', (email: string) => generateEncryptedToken(email, server.config.ENCRYPTION_SECRET));
    server.decorate('decryptEncryptedToken', (token: string) => decryptEncryptedToken(token, server.config.ENCRYPTION_SECRET));
};

declare module 'fastify' {
    interface FastifyInstance {
        encryptSessionId: (sessionId: string) => string;
        decryptSessionToken: (token: string) => string;
        generateEncryptedToken: (email: string) => string;
        decryptEncryptedToken: (token: string) => { email: string; timestamp: number };
    }
}

export default fp(cryptoPlugin);