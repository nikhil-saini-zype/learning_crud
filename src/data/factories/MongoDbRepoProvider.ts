import { AuditRepoMongo } from '../repositories/AuditRepoMongo.js';
import { IMongoRepo } from '../repositories/interfaces/IMongoRepo.js';

export class MongoDbRepoProvider {
    static getMongoDbRepo(): IMongoRepo {
        const mongoDbRepo: IMongoRepo = new AuditRepoMongo();

        return mongoDbRepo;
    }
};