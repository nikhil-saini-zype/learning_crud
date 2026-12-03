import { Type, Static } from 'typebox';

export namespace JobTypes {
    export enum QueueNameEnum {
        REPORT = 'REPORT'
    }

    export enum JobTypeEnum {
        GENERATE_REPORT = 'GENERATE_REPORT'
    }

    export enum JobStatusEnum {
        CREATED = 'created',
        WAITING = 'waiting',
        DELAYED = 'delayed',
        ACTIVE = 'active',
        COMPLETED = 'completed',
        FAILED = 'failed',
        DELAYED_RETRY = 'delayedRetry',
        PAUSED = 'paused'
    }

    const JobOptions = Type.Object({
        attempts: Type.Number(),
        delay: Type.Optional(Type.Number()),
        removeOnComplete: Type.Object({ age: Type.Number() }),
        removeOnFail: Type.Object({ age: Type.Number() })
    });
    export type TJobOptions = Static<typeof JobOptions>;
}