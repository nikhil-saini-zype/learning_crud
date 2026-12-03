import { BaseQueue } from "./BaseQueue.js";
import { JobTypes } from "./job.types.js";

export class ReportJobQueue extends BaseQueue {
    constructor() {
        super(JobTypes.QueueNameEnum.REPORT);
    }

    public getReportJobs() {
        return this.getJobs();
    }
}