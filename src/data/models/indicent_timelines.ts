import mongoose, { Schema, Document } from 'mongoose';
import { IncidentStatusEnum } from '../../types/common.js';

export interface ItimelineEntry {
    type: IncidentStatusEnum;
    actorUserId: string | null;
    message: string;
    metadata: unknown | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface IIncidentTimeline extends Document {
    incidentId: string;
    orgId: string;
    entries: ItimelineEntry[];
    createdAt: Date;
    updatedAt: Date;
}

const TimelineEntrySchema = new Schema(
    {
        type: {
            type: String,
            enum: Object.values(IncidentStatusEnum),
            required: true
        },
        actorUserId: { type: String, default: null },
        message: { type: String, required: true },
        metadata: { type: Schema.Types.Mixed, default: null },
    },
    {
        _id: true,
        timestamps: true
    }
);

const IncidentTimelineSchema = new Schema(
    {
        incidentId: { type: String, required: true, unique: true },
        orgId: { type: String, required: true, index: true },
        entries: {
            type: [TimelineEntrySchema],
            default: []
        }
    },
    {
        collection: 'incident_timelines',
        timestamps: true
    }
);

export const IncidentTimeline = mongoose.model<IIncidentTimeline>(
    'IncidentTimeline',
    IncidentTimelineSchema
)