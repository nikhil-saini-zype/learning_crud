import { Db } from 'mongodb';
import { IDashboardRepo } from './interfaces/IDashboardRepo.js';

export class DashboardRepoMongo implements IDashboardRepo {
    private mongoDb: Db;

    constructor(db: Db) {
        this.mongoDb = db;
    }

    
}