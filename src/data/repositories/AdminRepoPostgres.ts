import { PrismaClient } from '../models/prisma/generated/prisma-client-auth/index.js';
import { IAdminRepo } from './interfaces/IAdminRepo.js';

export class AdminRepoPostgres implements IAdminRepo {
    private prismaClient: PrismaClient;

    constructor(prismaClient: PrismaClient) {
        this.prismaClient = prismaClient;
    }

    
};