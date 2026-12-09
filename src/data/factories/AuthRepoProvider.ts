import { getAuthPostgresPrismaClient } from '../initializeDatabases.js';
import { AuthRepoPostgres } from '../repositories/AuthRepoPostgres.js';
import { IAuthRepo } from '../repositories/interfaces/IAuthRepo.js';

export class AuthRepoProvider {
    static getAuthRepo(): IAuthRepo {
        const authPostgresPrismaClient = getAuthPostgresPrismaClient();
        const authRepo: IAuthRepo = new AuthRepoPostgres(authPostgresPrismaClient);

        return authRepo;
    }
};