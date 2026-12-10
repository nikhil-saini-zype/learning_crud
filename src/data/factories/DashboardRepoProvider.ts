import { AuditRepoMongo } from '../repositories/AuditRepoMongo.js';
import { IMongoRepo } from '../repositories/interfaces/IMongoRepo.js';

export class DashboardRepoProvider {
    static getDashboardRepo(): IMongoRepo {
        const dashboardRepo: IMongoRepo = new AuditRepoMongo();

        return dashboardRepo;
    }
};