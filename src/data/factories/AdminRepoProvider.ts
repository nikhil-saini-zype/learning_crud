import { getAuthPostgresPrismaClient } from '../initializeDatabases.js';
import { AdminRepoPostgres } from '../repositories/AdminRepoPostgres.js';
import { IAdminRepo } from '../repositories/interfaces/IAdminRepo.js';

export class AdminRepoProvder {
    static getAdminRepo(): IAdminRepo {
        const adminPostgresPrismaClient = getAuthPostgresPrismaClient();
        const adminRepo: IAdminRepo = new AdminRepoPostgres(adminPostgresPrismaClient);
    
        return adminRepo;
    }
};