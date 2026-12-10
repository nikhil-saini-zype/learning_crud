import { IMongoRepo } from './interfaces/IMongoRepo.js';
import { Model } from 'mongoose';
import { AuditLogs, IAuditLogs } from '../models/audit_logs.js';
import { TAuditLogEntry, TSuperAdminAlert } from '../../apps/admin/admin.types.js';
import { ISuperAdminAlert, SuperAdminAlerts } from '../models/super_admin_alert.js';

export class AuditRepoMongo implements IMongoRepo {
    private auditLogCollection: Model<IAuditLogs>;
    private superAdminAlertCollection: Model<ISuperAdminAlert>;

    constructor() {
        this.auditLogCollection = AuditLogs;
        this.superAdminAlertCollection = SuperAdminAlerts;
    }

    async createAuditLog(auditLogData: TAuditLogEntry): Promise<void> {
        await this.auditLogCollection.insertOne(auditLogData);
    }

    async createSuperAdminAlert(alertData: TSuperAdminAlert): Promise<void> {
        await this.superAdminAlertCollection.insertOne(alertData);
    }
}