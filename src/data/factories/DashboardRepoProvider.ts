import { getDashboardDatabase } from '../initializeDatabases.js';
import { DashboardRepoMongo } from '../repositories/DashboardRepoMongo.js';
import { IDashboardRepo } from '../repositories/interfaces/IDashboardRepo.js';

export class DashboardRepoProvider {
    static getDashboardRepo(): IDashboardRepo {
        const dashboardMongoDB = getDashboardDatabase();
        const dashboardRepo: IDashboardRepo = new DashboardRepoMongo(dashboardMongoDB);

        return dashboardRepo;
    }
};