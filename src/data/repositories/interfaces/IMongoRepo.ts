import { TAuditLogEntry, TSuperAdminAlert } from '../../../apps/admin/admin.types.js';

export interface IMongoRepo {
    createAuditLog(auditLogData: TAuditLogEntry): Promise<void>;
    createSuperAdminAlert(alertData: TSuperAdminAlert): Promise<void>;
}