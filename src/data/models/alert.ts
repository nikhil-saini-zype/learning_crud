import mongoose, { Schema, Document } from 'mongoose';
import { AlertSoucesEnum } from '../../types/common.js';

export interface IAlert extends Document {
    orgId: string;
    serviceSlug: string;
    source: AlertSoucesEnum;
    fingerprint: string;
    rawPayload: unknown;
    ingestedAt: Date;
}

const AlertSchema = new Schema(
    {
        orgId: { type: String, required: true, index: true },
        serviceSlug: { type: String, required: true },
        source: {
            type: String,
            enum: Object.values(AlertSoucesEnum),
            required: true
        },
        fingerprint: { type: String, required: true, index: true },
        rawPayload: { type: Schema.Types.Mixed, required: true }
    },
    {
        collection: 'alerts',
        timestamps: {
            createdAt: "ingestedAt",
            updatedAt: false
        }
    }
);

AlertSchema.index({ orgId: 1, source: 1, ingestedAt: -1 });

export const Alerts = mongoose.model<IAlert>(
    'Alerts',
    AlertSchema
);