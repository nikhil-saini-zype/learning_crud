import { TPrismaUser } from '../../data.types.js';

export interface IAuthRepo {
    getSuperAdminClientRoleId(): Promise<string | null>;
    isUserSuperAdmin(userId: string): Promise<Boolean>;
    listUsers(): Promise<TPrismaUser[]>;
}