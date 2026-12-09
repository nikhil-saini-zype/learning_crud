import mongoose, { Schema, Document } from 'mongoose';
import { OrgRoleEnum, SystemRoleEnum } from '../../types/common.js';

export interface ITargetResource {
    type: string;
    id: string;
}

export interface IDiff {
    before: unknown | null;
    after: unknown | null;
}

export interface IRequestContext {
    id?: string;
    userAgent?: string;
    expiresAt?: Date | null;
}

export interface IAuditLogs extends Document {
    orgId: number | null;
    actorUserId: string;
    actorSystemRole: SystemRoleEnum;
    actorOrgRole: OrgRoleEnum | null;
    action: string;
    targetResource: ITargetResource;
    diff: IDiff;
    requestContext?: IRequestContext;
    createdAt: Date;
    updatedAt: Date;
}

const TargetResourceSchema = new Schema(
    {
        type: { type: String, required: true },
        id: { type: String, required: true }
    },
    { _id: false }
);

const DiffSchema = new Schema(
    {
        before: { type: Schema.Types.Mixed, default: null },
        after: { type: Schema.Types.Mixed, default: null }
    },
    { _id: false }
);

const RequestContextSchema = new Schema(
    {
        id: { type: String },
        userAgent: { type: String },
        expiresAt: {
            type: Date,
            expires: 0
        }
    },
    { _id: false}
);

const AuditLogSchema = new Schema(
    {
        orgId: { type: Number, index: true, default: null },
        actorUserId: { type: String, required: true, index: true },
        actorSystemRole: {
            type: String,
            enum: Object.values(SystemRoleEnum),
            required: true
        },
        actorOrgRole: {
            type: String,
            enum: [...Object.values(OrgRoleEnum), null],
            default: null
        },
        action: { type: String, required: true, index: true },
        targetResource: {
            type: TargetResourceSchema,
            required: true
        },
        diff: {
            type: DiffSchema,
            required: true,
            default: () => ({})
        },
        requestContext: { type: RequestContextSchema }
    },
    {
        collection: 'audit_logs',
        timestamps: true
    }
);

AuditLogSchema.index({ orgId: 1, createdAt: -1 });
AuditLogSchema.index({ actorUserId: 1, action: 1, createdAt: -1 });

export const AuditLogs = mongoose.model<IAuditLogs>(
    'AuditLogs',
    AuditLogSchema
);