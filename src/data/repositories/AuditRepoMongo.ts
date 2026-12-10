import { IMongoRepo } from './interfaces/IMongoRepo.js';
import { Model } from 'mongoose';
import { AuditLogs, IAuditLogs } from '../models/audit_logs.js';

export class AuditRepoMongo implements IMongoRepo {
    private auditLogCollection: Model<IAuditLogs>;

    constructor() {
        this.auditLogCollection = AuditLogs;
    }

    
}