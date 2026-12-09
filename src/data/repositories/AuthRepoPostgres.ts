import { SystemRoleEnum } from '../../types/common.js';
import { TPrismaUser } from '../data.types.js';
import { PrismaClient } from '../models/prisma/generated/prisma-client-auth/index.js';
import { IAuthRepo } from './interfaces/IAuthRepo.js';

export class AuthRepoPostgres implements IAuthRepo {
    private prismaClient: PrismaClient;

    constructor(prismaClient: PrismaClient) {
        this.prismaClient = prismaClient;
    }

    async getSuperAdminClientRoleId(): Promise<string | null> {
        const checkSuperAdmin = await this.prismaClient.user.findFirst({
            where: {
                systemRole: SystemRoleEnum.SUPER_ADMIN
            },
            select: {
                id: true
            }
        });
        return checkSuperAdmin?.id ?? null;
    }

    async isUserSuperAdmin(userId: string): Promise<Boolean> {
        const isSuperAdmin = await this.prismaClient.user.findFirst({
            where: {
                id: userId,
                systemRole: SystemRoleEnum.SUPER_ADMIN
            }
        });
        return !!isSuperAdmin;
    }

    async listUsers(): Promise<TPrismaUser[]> {
        const allUsers = await this.prismaClient.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                systemRole: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            }
        });
        return allUsers;
    }
};