import mongoose, { Schema, Document } from 'mongoose';
import { RunbookStepTypeEnum, SeverityEnum } from '../../types/common.js';

export interface IRunbookStep {
    order: number;
    title: string;
    stepType: RunbookStepTypeEnum;
    config: unknown | null;
}

export interface IRunbook extends Document {
    orgId: number;
    serviceId: number;
    name: string;
    triggerSeverities: SeverityEnum[];
    steps: IRunbookStep[];
    createdAt: Date;
    updatedAt: Date;
}

const RunbookStepSchema = new Schema(
    {
        order: { type: Number, required: true },
        title: { type: String, required: true },
        stepType: {
            type: String,
            enum: Object.values(RunbookStepTypeEnum),
            required: true
        },
        config: { type: Schema.Types.Mixed, required: true }
    },
    { _id: false }
);

const RunbookSchema = new Schema(
    {
        orgId: { type: Number, required: true, index: true },
        serviceId: { type: Number, required: true, index: true },
        name: { type: String, required: true },
        triggerSeverities: {
            type: [{
                type: String,
                enum: Object.values(SeverityEnum)
            }],
            default: []
        },
        steps: {
            type: [RunbookStepSchema],
            default: []
        }
    },
    {
        collection: 'runbooks',
        timestamps: true
    }
);

export const Runbooks = mongoose.model<IRunbook>(
    'Runbooks',
    RunbookSchema
);